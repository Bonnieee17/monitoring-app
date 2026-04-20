import { Router, Request, Response } from 'express';
import { generateHealthChecks, generateMetricsHistory } from '../services/mockData.service';
import { ApiResponse, HealthCheck, SystemMetrics } from '../models/types';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const checks = generateHealthChecks();
  const response: ApiResponse<HealthCheck[]> = {
    success: true,
    data: checks,
    timestamp: new Date().toISOString()
  };
  res.json(response);
});

router.get('/metrics', (_req: Request, res: Response) => {
  const metrics = generateMetricsHistory(24);
  const response: ApiResponse<SystemMetrics[]> = {
    success: true,
    data: metrics,
    timestamp: new Date().toISOString()
  };
  res.json(response);
});

export default router;
