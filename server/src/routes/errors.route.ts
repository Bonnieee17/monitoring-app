import { Router, Request, Response } from 'express';
import { generateErrors } from '../services/mockData.service';
import { ApiResponse, ErrorReport } from '../models/types';

const router = Router();

// In-memory store for resolve toggling
let errorStore: ErrorReport[] = generateErrors();

router.get('/', (_req: Request, res: Response) => {
  const response: ApiResponse<ErrorReport[]> = {
    success: true,
    data: errorStore,
    timestamp: new Date().toISOString()
  };
  res.json(response);
});

router.patch('/:id/resolve', (req: Request, res: Response) => {
  const { id } = req.params;
  const error = errorStore.find(e => e.id === id);
  if (!error) {
    res.status(404).json({ success: false, message: 'Error not found' });
    return;
  }
  error.resolved = !error.resolved;
  res.json({ success: true, data: error, timestamp: new Date().toISOString() });
});

export default router;
