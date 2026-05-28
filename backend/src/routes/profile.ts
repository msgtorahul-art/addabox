import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// GET /api/profile/:userId
router.get('/:userId', async (req, res) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.params.userId },
      include: { user: true }
    });
    // Return a clean 200 payload with fallback blanks if no data exists yet
    if (!profile) {
      return res.status(200).json({
         userId: req.params.userId,
         fullName: '', businessName: '', city: '', phone: '',
         businessCategory: '', defaultCta: '', preferredHashtags: '',
         profileImageUrl: ''
      });
    }
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// POST /api/profile/:userId
router.post('/:userId', async (req, res) => {
  try {
    const profile = await prisma.profile.upsert({
      where: { userId: req.params.userId },
      update: {
        fullName: req.body.fullName,
        businessName: req.body.businessName,
        city: req.body.city,
        phone: req.body.phone,
        businessCategory: req.body.businessCategory,
        defaultCta: req.body.defaultCta,
        preferredHashtags: req.body.preferredHashtags,
        profileImageUrl: req.body.profileImageUrl,
      },
      create: {
        userId: req.params.userId,
        fullName: req.body.fullName,
        businessName: req.body.businessName,
        city: req.body.city,
        phone: req.body.phone,
        businessCategory: req.body.businessCategory,
        defaultCta: req.body.defaultCta,
        preferredHashtags: req.body.preferredHashtags,
        profileImageUrl: req.body.profileImageUrl,
      }
    });
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
