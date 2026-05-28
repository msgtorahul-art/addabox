import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
let prisma: any;
try {
  prisma = new PrismaClient();
} catch (e) {
  console.warn('Prisma Client initialization failed. Using mock client.');
  prisma = {
    user: { findUnique: async () => null, create: async (d: any) => d.data },
    profile: { findUnique: async () => null, upsert: async () => null, findMany: async () => [] },
    connection: { create: async (d: any) => d.data },
    socialConnection: { findFirst: async () => null, create: async (d: any) => d.data, update: async (d: any) => d.data, findMany: async () => [] },
    marketplaceMatch: { create: async (d: any) => d.data, update: async (d: any) => d.data, findMany: async () => [] },
    post: { create: async (d: any) => d.data, findMany: async () => [] },
    notification: { findMany: async () => [], create: async (d: any) => d.data },
    distributionLog: { create: async (d: any) => d.data, findMany: async () => [] }
  };
}
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import profileRoutes from './routes/profile';
import inboxRoutes from './routes/inbox';
import marketplaceRoutes from './routes/marketplace';
import postsRoutes from './routes/posts';
import mediaRoutes from './routes/media';
import notificationsRoutes from './routes/notifications';
import oauthRoutes from './routes/oauth';
import distributionRoutes from './routes/distribution';
import analyticsRoutes from './routes/analytics';

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/inbox', inboxRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/oauth', oauthRoutes);
app.use('/api/distribution', distributionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', postsRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

export { prisma };
