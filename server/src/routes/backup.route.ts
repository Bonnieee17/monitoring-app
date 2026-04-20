import { Router, Request, Response } from 'express';
import { generateBackups } from '../services/mockData.service';
import { ApiResponse, BackupJob } from '../models/types';

const router = Router();

let backupStore: BackupJob[] = generateBackups();

router.get('/', (_req: Request, res: Response) => {
  const response: ApiResponse<BackupJob[]> = {
    success: true,
    data: backupStore,
    timestamp: new Date().toISOString()
  };
  res.json(response);
});

router.post('/:id/trigger', (req: Request, res: Response) => {
  const { id } = req.params;
  const job = backupStore.find(b => b.id === id);
  if (!job) {
    res.status(404).json({ success: false, message: 'Backup job not found' });
    return;
  }
  job.status = 'running';
  job.startedAt = new Date().toISOString();
  job.completedAt = undefined;

  // Simulate completion after 5s
  setTimeout(() => {
    job.status = 'success';
    job.completedAt = new Date().toISOString();
    job.sizeBytes = Math.floor(Math.random() * 2_000_000_000) + 100_000_000;
  }, 5000);

  res.json({ success: true, data: job, timestamp: new Date().toISOString(), message: 'Backup triggered' });
});

export default router;
