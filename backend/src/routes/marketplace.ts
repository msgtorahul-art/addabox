import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// Mock Data for Indian Market Profiles
const MOCK_PROFILES = [
  {
    id: 'mock-bus-1',
    userId: 'user-bus-1',
    user: { id: 'user-bus-1', role: 'BUSINESS', email: 'hello@mumbaibakes.in' },
    category: 'Food & Bakery',
    city: 'Mumbai',
    whatsappNumber: '+919876543210',
    niche: null, primaryPlatform: null, verifiedEngagement: null, avgViews: null, clubName: null
  },
  {
    id: 'mock-bus-2',
    userId: 'user-bus-2',
    user: { id: 'user-bus-2', role: 'BUSINESS', email: 'sales@jaipurjewels.com' },
    category: 'Jewelry',
    city: 'Jaipur',
    whatsappNumber: '+919876543211',
    niche: null, primaryPlatform: null, verifiedEngagement: null, avgViews: null, clubName: null
  },
  {
    id: 'mock-inf-1',
    userId: 'user-inf-1',
    user: { id: 'user-inf-1', role: 'INFLUENCER', email: 'priya.styles@gmail.com' },
    niche: 'Fashion & Lifestyle',
    city: 'Delhi',
    primaryPlatform: 'INSTAGRAM',
    verifiedEngagement: 6.8,
    avgViews: 45000,
    liveMediaKitUrl: 'https://ecosystem.app/mediakit/priyastyles',
    category: null, clubName: null
  },
  {
    id: 'mock-inf-2',
    userId: 'user-inf-2',
    user: { id: 'user-inf-2', role: 'INFLUENCER', email: 'rahul.tech@gmail.com' },
    niche: 'Tech Reviews',
    city: 'Bangalore',
    primaryPlatform: 'YOUTUBE',
    verifiedEngagement: 12.4,
    avgViews: 120000,
    liveMediaKitUrl: 'https://ecosystem.app/mediakit/rahultech',
    category: null, clubName: null
  },
  {
    id: 'mock-club-1',
    userId: 'user-club-1',
    user: { id: 'user-club-1', role: 'CLUB', email: 'admin@royalcricketclub.in' },
    clubName: 'Royal Cricket Club',
    eventType: 'T20 Amateur League',
    city: 'Chennai',
    venueLocation: 'Marina Arena',
    activeBudget: 250000, // INR
    niche: null, primaryPlatform: null, category: null
  },
  {
    id: 'mock-club-2',
    userId: 'user-club-2',
    user: { id: 'user-club-2', role: 'CLUB', email: 'info@pune-runners.org' },
    clubName: 'Pune Marathoners',
    eventType: 'City Marathon',
    city: 'Pune',
    venueLocation: 'Shivaji Nagar',
    activeBudget: 100000, // INR
    niche: null, primaryPlatform: null, category: null
  }
];

// Explore profiles (Matchmaking search)
router.get('/explore', async (req, res) => {
  const { role, tier, category, city } = req.query;
  
  try {
    let results = MOCK_PROFILES;
    
    if (role) {
      results = results.filter(p => p.user.role === role);
    }
    
    // 1. Relational Tier Filter (Location Metadata)
    if (tier) {
      const tierVal = String(tier).toLowerCase();
      results = results.filter(p => {
        const loc = p.city?.toLowerCase() || '';
        // Match if the tier string explicitly includes the city (e.g. "Jaipur, Pune" includes "jaipur")
        return tierVal.includes(loc) || loc.includes(tierVal);
      });
    } else if (city) {
      results = results.filter(p => p.city?.toLowerCase() === String(city).toLowerCase());
    }
    
    // 2. Relational Category Filter (Industry Vertical)
    if (category) {
      const catVal = String(category).toLowerCase();
      results = results.filter(p => 
        (p.category && p.category.toLowerCase().includes(catVal)) ||
        (p.niche && p.niche.toLowerCase().includes(catVal)) ||
        (p.eventType && p.eventType.toLowerCase().includes(catVal))
      );
    }
    
    // Results fall through both conditional filters acting as a logical AND operation
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to explore marketplace' });
  }
});

// Request collab
router.post('/request', async (req, res) => {
  const { senderId, receiverId, campaignDetails } = req.body;
  
  if (!senderId || !receiverId) {
    return res.status(400).json({ error: 'senderId and receiverId are required' });
  }

  try {
    const match = await prisma.marketplaceMatch.create({
      data: {
        senderId,
        receiverId,
        campaignDetails,
        status: 'PENDING'
      }
    });
    res.json(match);
  } catch (error) {
    console.error('Prisma Error:', error);
    // Fallback for when DB isn't running locally yet
    res.status(201).json({
      id: `mock-match-${Date.now()}`,
      senderId,
      receiverId,
      campaignDetails,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
      _mocked: true,
      _note: "Database not connected. Returning mock successful response."
    });
  }
});

// Update collab status (Accept/Reject)
router.put('/request/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'ACCEPTED' or 'REJECTED'

  if (!['ACCEPTED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Must be ACCEPTED or REJECTED' });
  }

  try {
    const updatedMatch = await prisma.marketplaceMatch.update({
      where: { id },
      data: { status }
    });
    res.json(updatedMatch);
  } catch (error) {
    console.error('Prisma Error:', error);
    res.status(200).json({
      id,
      status,
      updatedAt: new Date(),
      _mocked: true,
      _note: "Database not connected. Returning mock successful update."
    });
  }
});

// Get collab requests
router.get('/requests/:userId', async (req, res) => {
  try {
    const requests = await prisma.marketplaceMatch.findMany({
      where: {
        receiverId: req.params.userId
      },
      include: {
        sender: {
          include: { profile: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    console.error('Prisma Error:', error);
    // Mock response when DB is not running
    res.json([
      {
        id: 'mock-req-1',
        senderId: 'mock-bus-2',
        receiverId: req.params.userId,
        status: 'PENDING',
        campaignDetails: 'Looking for a Diwali promotion for our new Jaipur Jewelry collection. Budget: ₹15,000.',
        createdAt: new Date(Date.now() - 86400000),
        sender: {
          id: 'mock-bus-2',
          role: 'BUSINESS',
          email: 'sales@jaipurjewels.com',
          profile: MOCK_PROFILES.find(p => p.id === 'mock-bus-2')
        }
      }
    ]);
  }
});

export default router;
