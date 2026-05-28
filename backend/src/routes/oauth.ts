import { Router } from 'express';
import { prisma } from '../server';

const router = Router();

// GET /api/oauth/:provider/start
router.get('/:provider/start', (req, res) => {
  const { provider } = req.params;
  const targetProvider = provider.toUpperCase();
  
  if (!['INSTAGRAM', 'FACEBOOK', 'YOUTUBE', 'WHATSAPP'].includes(targetProvider)) {
    return res.status(400).json({ error: 'Unsupported provider' });
  }

  // Graceful Degradation: Missing external credentials fallback
  const fallbackAuthUrl = `https://clubsocial-mock-auth.com/authorize?provider=${targetProvider}&state=test_fallback`;
  
  res.status(200).json({ authUrl: fallbackAuthUrl });
});

// GET /api/oauth/:provider/callback
router.get('/:provider/callback', async (req, res) => {
  const { provider } = req.params;
  const targetProvider = provider.toUpperCase();
  const { code, state, userId } = req.query;

  if (!userId || typeof userId !== 'string') {
     return res.status(400).json({ error: 'userId is required for callback testing in fallback mode' });
  }

  try {
    // TODO: Implement Crypto/AES token encryption
    const mockAccessToken = `mock_enc_access_${Date.now()}`;
    const mockRefreshToken = `mock_enc_refresh_${Date.now()}`;

    // Upsert or Create connection
    const existingConnection = await prisma.socialConnection.findFirst({
      where: { userId, provider: targetProvider }
    });

    if (existingConnection) {
      await prisma.socialConnection.update({
        where: { id: existingConnection.id },
        data: {
          accessTokenEncrypted: mockAccessToken,
          refreshTokenEncrypted: mockRefreshToken,
          status: 'CONNECTED',
          platformUserId: `mock_platform_${targetProvider}`,
          scopes: 'public_profile,publish_video',
          expiresAt: new Date(Date.now() + 3600 * 1000)
        }
      });
    } else {
      await prisma.socialConnection.create({
        data: {
          userId,
          provider: targetProvider,
          accessTokenEncrypted: mockAccessToken,
          refreshTokenEncrypted: mockRefreshToken,
          status: 'CONNECTED',
          platformUserId: `mock_platform_${targetProvider}`,
          scopes: 'public_profile,publish_video',
          expiresAt: new Date(Date.now() + 3600 * 1000)
        }
      });
    }

    res.status(200).json({ success: true, message: `${targetProvider} connected successfully via fallback.` });
  } catch (error) {
    console.error('Callback error:', error);
    res.status(500).json({ error: 'Failed to process callback' });
  }
});

// POST /api/oauth/:provider/disconnect
router.post('/:provider/disconnect', async (req, res) => {
  const { provider } = req.params;
  const targetProvider = provider.toUpperCase();
  const { userId } = req.body;

  try {
    const connection = await prisma.socialConnection.findFirst({
      where: { userId, provider: targetProvider }
    });

    if (!connection) {
       return res.status(404).json({ error: 'Connection not found' });
    }

    await prisma.socialConnection.update({
      where: { id: connection.id },
      data: {
        accessTokenEncrypted: null,
        refreshTokenEncrypted: null,
        status: 'DISCONNECTED',
        platformUserId: null,
        scopes: null,
        expiresAt: null
      }
    });

    res.status(200).json({ 
       success: true, 
       message: `${targetProvider} disconnected.`,
       status: 'DISCONNECTED'
    });
  } catch (error) {
    console.error('Disconnect error:', error);
    res.status(500).json({ error: 'Failed to disconnect provider' });
  }
});

// GET /api/oauth/connections/:userId
router.get('/connections/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const connections = await prisma.socialConnection.findMany({
      where: { userId }
    });

    // Enforce absolute token privacy
    const sanitized = connections.map((conn: any) => ({
      provider: conn.provider,
      status: conn.status,
      scopes: conn.scopes,
      updatedAt: conn.updatedAt
    }));

    res.status(200).json(sanitized);
  } catch (error) {
    console.error('Fetch connections error:', error);
    res.status(500).json({ error: 'Failed to fetch connections' });
  }
});

export default router;
