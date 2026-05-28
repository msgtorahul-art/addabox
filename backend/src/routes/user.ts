import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// GET USER PROFILE
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        businessName: true,
        phone: true,
        city: true,
        profilePicUrl: true,
        activeRole: true,
        isDeleted: true
      }
    });

    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// UPDATE USER PROFILE
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, businessName, phone, city, activeRole } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser || existingUser.isDeleted) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { name, businessName, phone, city, activeRole },
      select: {
        id: true,
        name: true,
        businessName: true,
        phone: true,
        city: true,
        profilePicUrl: true,
        activeRole: true
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// UPDATE AVATAR
router.post('/:id/avatar', async (req, res) => {
  const { id } = req.params;
  const { avatarBase64 } = req.body;

  if (!avatarBase64) {
    return res.status(400).json({ error: 'Avatar data is required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser || existingUser.isDeleted) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Usually this would upload to S3. Here we simulate by storing the data URL string reference.
    const profilePicUrl = `data:image/jpeg;base64,${avatarBase64}`;

    await prisma.user.update({
      where: { id },
      data: { profilePicUrl }
    });

    res.json({ profilePicUrl });
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ error: 'Failed to update avatar' });
  }
});

// DELETE USER (STORE COMPLIANCE: HARD CASCADE PURGE)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hard delete with cascade (removes user and all their posts automatically)
    await prisma.user.delete({
      where: { id }
    });

    res.json({ message: 'User account and all related data purged permanently.' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user account' });
  }
});

// GET USER ANALYTICS METRICS
router.get('/:id/analytics', async (req, res) => {
  const { id } = req.params;
  
  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const postCount = await prisma.post.count({ where: { userId: id } });
    
    // Simulate deep relational analytical metrics based on post density
    const profileViews = postCount * 42 + 105;
    const deepLinkClicks = Math.floor(profileViews * 0.28);
    const conversionRate = "4.8%";
    const topCategoryReach = existingUser.activeRole === 'BUSINESS' ? 'Food & E-Commerce' : 
                             existingUser.activeRole === 'INFLUENCER' ? 'Lifestyle & Fashion' : 'Local Sports';

    res.status(200).json({
      postCount,
      profileViews,
      deepLinkClicks,
      conversionRate,
      topCategoryReach
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to generate user analytics' });
  }
});

export default router;
