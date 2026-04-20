import express from 'express';
import { corsMiddleware } from './middleware/cors.middleware';
import logsRouter from './routes/logs.route';
import healthRouter from './routes/health.route';
import errorsRouter from './routes/errors.route';
import backupRouter from './routes/backup.route';

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(corsMiddleware);
app.use(express.json());

// ── Request logger ───────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/logs',    logsRouter);
app.use('/api/health',  healthRouter);
app.use('/api/errors',  errorsRouter);
app.use('/api/backups', backupRouter);

// ── Root health endpoint ─────────────────────────────────────
app.get('/api', (_req, res) => {
  res.json({
    name: 'DevOps Monitor API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
    endpoints: ['/api/logs', '/api/health', '/api/health/metrics', '/api/errors', '/api/backups']
  });
});

app.listen(PORT, () => {
  console.log(`\n⚡ DevOps Monitor API running at http://localhost:${PORT}/api\n`);
});

export default app;
