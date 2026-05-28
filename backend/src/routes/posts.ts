import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { prisma } from '../server';
import 'dotenv/config';

const router = Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// POST /api/posts
router.post('/posts', async (req, res) => {
  const { caption, role, businessName, city, isAiGenerated, postToInstagram, postToFacebook, forwardToWhatsApp, postImageUrl, userId } = req.body;
  try {
    const newPost = await prisma.post.create({
      data: {
        caption,
        role: role || 'USER',
        businessName,
        city,
        isAiGenerated: !!isAiGenerated,
        postedToInstagram: !!postToInstagram,
        postedToFacebook: !!postToFacebook,
        postedToWhatsApp: !!forwardToWhatsApp,
        postImageUrl: postImageUrl || null,
        userId: userId || 'dev-user-id'
      }
    });
    res.status(200).json(newPost);
  } catch (error) {
    console.error('Error creating post:', error);
    // FALLBACK PROTECTION: Return a mock object if DB fails.
    res.status(200).json({ id: Date.now().toString(), caption, role, fallback: true });
  }
});

// GET /api/posts/:userId
router.get('/posts/:userId', async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        comments: true,
        reactions: true,
        savedBy: true
      }
    });
    
    const mapped = posts.map((p: any) => ({
       id: p.id,
       businessName: p.businessName || p.role,
       role: p.role,
       city: p.city || 'India',
       timestamp: p.createdAt,
       caption: p.caption,
       attachedImage: p.postImageUrl,
       isAiGenerated: p.isAiGenerated,
       status: 'live',
       likes: p.reactions.length,
       isLiked: p.reactions.some((r: any) => r.userId === req.params.userId),
       comments: p.comments.map((c: any) => ({ id: c.id, text: c.text, userName: c.userName })),
       saved: p.savedBy.some((s: any) => s.userId === req.params.userId),
       isMine: p.userId === req.params.userId
    }));
    res.status(200).json(mapped);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(200).json([]); // Fallback
  }
});

// POST /api/posts/:postId/comment
router.post('/posts/:postId/comment', async (req, res) => {
  try {
    const { userId, userName, text } = req.body;
    const comment = await prisma.comment.create({
      data: {
         postId: req.params.postId,
         userId: userId || 'dev-user-id',
         userName: userName || 'User',
         text: text
      }
    });
    res.status(200).json(comment);
  } catch (error) {
    res.status(200).json({ success: true, fallback: true });
  }
});

// POST /api/posts/:postId/like
router.post('/posts/:postId/like', async (req, res) => {
  try {
    const { userId } = req.body;
    const uid = userId || 'dev-user-id';
    const existing = await prisma.postReaction.findFirst({
       where: { postId: req.params.postId, userId: uid }
    });
    if (existing) {
       await prisma.postReaction.delete({ where: { id: existing.id } });
       res.status(200).json({ liked: false });
    } else {
       await prisma.postReaction.create({
          data: { postId: req.params.postId, userId: uid, type: 'like' }
       });
       res.status(200).json({ liked: true });
    }
  } catch(error) {
    res.status(200).json({ success: true, fallback: true });
  }
});

// POST /api/posts/:postId/save
router.post('/posts/:postId/save', async (req, res) => {
  try {
    const { userId } = req.body;
    const uid = userId || 'dev-user-id';
    const existing = await prisma.savedPost.findFirst({
       where: { postId: req.params.postId, userId: uid }
    });
    if (existing) {
       await prisma.savedPost.delete({ where: { id: existing.id } });
       res.status(200).json({ saved: false });
    } else {
       await prisma.savedPost.create({
          data: { postId: req.params.postId, userId: uid }
       });
       res.status(200).json({ saved: true });
    }
  } catch(error) {
    res.status(200).json({ success: true, fallback: true });
  }
});

// Live Gemini AI Copywriting assistant route
router.post('/ai/generate', async (req, res) => {
  const { prompt, role } = req.body;

  let systemPrompt = "";

  if (role === 'BUSINESS') {
    systemPrompt = "You are an elite D2C copywriter. Write a high-conversion sales copy based on the user's brief. Include engaging emojis, localized Indian commerce hashtags, and a dedicated WhatsApp broadcast block at the end.";
  } else if (role === 'INFLUENCER') {
    systemPrompt = "You are a viral community strategist. Output an organic, high-hook lifestyle caption option based on the brief. Make it engaging, relatable, and prompt followers to interact in the comments.";
  } else {
    systemPrompt = "You are an enthusiastic local sports club manager. Write a loud, stadium-announcement styled caption rallying the community to support local sports based on the brief.";
  }

  try {
    const response = await ai.models.generateContent({ 
      model: 'gemini-2.5-flash', 
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Brief: ${prompt}` }] }
      ] 
    });
    
    const generatedCaption = response.text || "Error: No response generated from AI.";
    res.status(200).json({ generatedCaption });
  } catch (error: any) {
    console.error("AI Generation Error:", error.message || error);
    res.status(200).json({ 
      generatedCaption: `[AI SERVICE REJECTED] - ${error.message || 'Unknown network error. Check API key.'}` 
    });
  }
});

export default router;
