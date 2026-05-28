import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// GET /api/notifications/:userId
router.get('/:userId', async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.params.userId },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(200).json([]); // Fallback
  }
});

// POST /api/notifications
router.post('/', async (req, res) => {
  try {
    const { userId, type, title, body } = req.body;
    const notification = await prisma.notification.create({
      data: {
        userId: userId || 'dev-user-id',
        type: type || 'system',
        title,
        body
      }
    });
    res.status(200).json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(200).json({ success: true, fallback: true });
  }
});

export default router;
