import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// GET /api/analytics/:userId
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const totalPosts = await prisma.post.count({ where: { userId } });
    
    const userPosts = await prisma.post.findMany({
      where: { userId },
      select: { id: true }
    });
    const postIds = userPosts.map((p: any) => p.id);

    const totalLikes = await prisma.postReaction.count({
      where: { postId: { in: postIds }, type: 'like' }
    });

    const totalComments = await prisma.comment.count({
      where: { postId: { in: postIds } }
    });

    const totalSaves = await prisma.savedPost.count({
      where: { postId: { in: postIds } }
    });

    let engagementRate = 0.0;
    if (totalPosts > 0) {
      engagementRate = ((totalLikes + totalComments + totalSaves) / totalPosts) * 100;
    }

    let platformDistribution = {};
    if (prisma.distributionLog && typeof prisma.distributionLog.groupBy === 'function') {
      const distributions = await prisma.distributionLog.groupBy({
        by: ['provider'],
        where: { userId },
        _count: { provider: true }
      });

      platformDistribution = distributions.reduce((acc: any, curr: any) => {
         acc[curr.provider] = curr._count.provider;
         return acc;
      }, {});
    }

    res.status(200).json({
      success: true,
      data: {
        totalPosts,
        totalLikes,
        totalComments,
        totalSaves,
        engagementRate,
        platformDistribution
      }
    });

  } catch (error) {
    console.error('Analytics fallback:', error);
    res.status(200).json({
      success: true,
      data: {
        totalPosts: 0,
        totalLikes: 0,
        totalComments: 0,
        totalSaves: 0,
        engagementRate: 0.0,
        platformDistribution: {},
        fallback: true
      }
    });
  }
});

export default router;
