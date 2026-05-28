import { Router } from 'express';

const router = Router();

// Mock unified inbox endpoint
router.get('/unified/:userId', async (req, res) => {
  const { role } = req.query; // Passed from frontend to determine mock data shape
  
  // In a real scenario, we'd fetch the user's connections (Meta/YouTube tokens)
  // and aggregate data from their respective APIs.

  if (role === 'BUSINESS') {
    // WhatsApp and Instagram streams for an Indian Business
    return res.json([
      {
        id: 'msg-bus-1',
        platform: 'WHATSAPP_BUSINESS',
        sender: '+91 98989 12345',
        senderName: 'Anjali Sharma',
        content: 'Hi, is the red Kanjeevaram saree available for delivery to Pune?',
        timestamp: new Date(),
        status: 'UNREAD',
        tags: ['LEAD', 'INQUIRY']
      },
      {
        id: 'msg-bus-2',
        platform: 'INSTAGRAM_DM',
        sender: 'riya_fashionista',
        senderName: 'Riya Fashion',
        content: 'Order #4599 received. The packaging was beautiful, thank you! ❤️',
        timestamp: new Date(Date.now() - 3600000),
        status: 'READ',
        tags: ['ORDER DELIVERED', 'FEEDBACK']
      },
      {
        id: 'msg-bus-3',
        platform: 'FACEBOOK_COMMENT',
        sender: 'Vikram Singh',
        senderName: 'Vikram Singh',
        content: 'Do you guys do bulk orders for corporate Diwali gifting?',
        timestamp: new Date(Date.now() - 86400000),
        status: 'UNREAD',
        tags: ['BULK LEAD']
      }
    ]);
  }

  if (role === 'INFLUENCER') {
    // Keyword-triggered collaboration messages for a Creator
    return res.json([
      {
        id: 'msg-inf-1',
        platform: 'INSTAGRAM_DM',
        sender: 'himalaya_wellness',
        senderName: 'Himalaya Wellness India',
        content: 'Hi! We love your feed. Would you be interested in a PR collaboration for our new Neem face wash range? Let us know your commercial rates.',
        timestamp: new Date(),
        status: 'UNREAD',
        tags: ['COLLAB INQUIRY', 'PR RATE']
      },
      {
        id: 'msg-inf-2',
        platform: 'YOUTUBE_BUSINESS_EMAIL', // Aggregated via Gmail/YouTube API
        sender: 'sponsorships@boat-lifestyle.com',
        senderName: 'boAt Lifestyle',
        content: 'Sponsorship Opportunity: boAt Airdopes review video. Please share your live media kit and average views for the last 5 videos.',
        timestamp: new Date(Date.now() - 7200000),
        status: 'READ',
        tags: ['SPONSORSHIP']
      }
    ]);
  }

  // Fallback if role is missing or unknown
  res.json([]);
});

// Mock notification center (for clubs)
router.get('/notifications/:userId', async (req, res) => {
  // YouTube Live Chat matrices and Facebook mentions for a Sports Club
  const mockNotifications = [
    {
      id: 'notif-club-1',
      platform: 'YOUTUBE_LIVE_CHAT',
      type: 'SUPER_CHAT',
      sender: 'CricketFanatic99',
      content: 'Great shot! Here is ₹500 for the club fund. When are the finals?',
      amount: '₹500.00',
      timestamp: new Date(),
    },
    {
      id: 'notif-club-2',
      platform: 'FACEBOOK_PAGE',
      type: 'MENTION',
      sender: 'Local Sports News Pune',
      content: 'The Royal Cricket Club dominates the semi-finals against Deccan Chargers! Watch the highlights here.',
      timestamp: new Date(Date.now() - 14400000),
    },
    {
      id: 'notif-club-3',
      platform: 'INSTAGRAM_STORY',
      type: 'STORY_MENTION',
      sender: 'rahul_athlete',
      content: '@royalcricketclub The ground conditions today were perfect for the match! 🏏🔥',
      timestamp: new Date(Date.now() - 86400000),
    }
  ];
  
  res.json(mockNotifications);
});

export default router;
