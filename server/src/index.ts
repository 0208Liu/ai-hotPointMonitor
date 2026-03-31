import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cron from 'node-cron';

import { prisma } from './db.js';
import keywordsRouter from './routes/keywords.js';
import hotspotsRouter from './routes/hotspots.js';
import settingsRouter from './routes/settings.js';
import notificationsRouter from './routes/notifications.js';
import { runHotspotCheck } from './jobs/hotspotChecker.js';

dotenv.config({ override: true });

const app = express();
const httpServer = createServer(app);
let isManualCheckRunning = false;
let manualCheckStartedAt: string | null = null;
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/keywords', keywordsRouter);
app.use('/api/hotspots', hotspotsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/notifications', notificationsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manual trigger for hotspot check
app.post('/api/check-hotspots', async (req, res) => {
  if (isManualCheckRunning) {
    return res.status(409).json({
      error: 'A manual hotspot check is already running',
      startedAt: manualCheckStartedAt
    });
  }

  isManualCheckRunning = true;
  manualCheckStartedAt = new Date().toISOString();
  io.emit('scan:status', {
    running: true,
    startedAt: manualCheckStartedAt,
    source: 'manual'
  });
  void runHotspotCheck(io, 'manual')
    .catch((error) => {
      console.error('❌ Manual hotspot check failed:', error);
    })
    .finally(() => {
      isManualCheckRunning = false;
      io.emit('scan:status', {
        running: false,
        startedAt: manualCheckStartedAt,
        finishedAt: new Date().toISOString(),
        source: 'manual'
      });
      manualCheckStartedAt = null;
    });

  res.json({ message: 'Hotspot check started' });
});

// Query current manual scan status
app.get('/api/check-hotspots/status', (req, res) => {
  res.json({
    running: isManualCheckRunning,
    startedAt: manualCheckStartedAt
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('subscribe', (keywords: string[]) => {
    keywords.forEach(kw => socket.join(`keyword:${kw}`));
    console.log(`Socket ${socket.id} subscribed to:`, keywords);
  });

  socket.on('unsubscribe', (keywords: string[]) => {
    keywords.forEach(kw => socket.leave(`keyword:${kw}`));
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Scheduled job: Run hotspot check every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  console.log('🔄 Running scheduled hotspot check...');
  try {
    await runHotspotCheck(io, 'scheduled');
    console.log('✅ Scheduled hotspot check completed');
  } catch (error) {
    console.error('❌ Scheduled hotspot check failed:', error);
  }
});

// Export for use in other modules
export { io };

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`
  🔥 热点监控服务启动成功!
  📡 Server running on http://localhost:${PORT}
  🔌 WebSocket ready
  ⏰ Hotspot check scheduled every 30 minutes
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down...');
  await prisma.$disconnect();
  process.exit(0);
});
