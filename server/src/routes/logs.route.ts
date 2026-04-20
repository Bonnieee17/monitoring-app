import { Router, Request, Response } from 'express';
import { generateLogs } from '../services/mockData.service';
import { ApiResponse, LogEntry } from '../models/types';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const logs = generateLogs(60);
  const response: ApiResponse<LogEntry[]> = {
    success: true,
    data: logs,
    timestamp: new Date().toISOString(),
    message: `Returned ${logs.length} log entries`
  };
  res.json(response);
});

router.get('/stream', (_req: Request, res: Response) => {
  // Simulated SSE stream
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const send = () => {
    const [log] = generateLogs(1);
    res.write(`data: ${JSON.stringify(log)}\n\n`);
  };

  send();
  const interval = setInterval(send, 3000);
  _req.on('close', () => clearInterval(interval));
});

export default router;
