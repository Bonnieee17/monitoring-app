// ============================================================
//  Frontend Models - mirror server types
// ============================================================

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type HealthStatus = 'healthy' | 'degraded' | 'down';
export type BackupStatus = 'success' | 'failed' | 'running' | 'pending';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface HealthCheck {
  id: string;
  service: string;
  status: HealthStatus;
  responseTime: number;
  uptime: number;
  lastChecked: string;
  endpoint: string;
  message?: string;
}

export interface ErrorReport {
  id: string;
  timestamp: string;
  service: string;
  errorCode: string;
  message: string;
  stackTrace?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
  occurrences: number;
}

export interface BackupJob {
  id: string;
  name: string;
  status: BackupStatus;
  startedAt: string;
  completedAt?: string;
  sizeBytes: number;
  target: string;
  retention: string;
  nextRun: string;
}

export interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  network: { in: number; out: number };
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  message?: string;
}

export interface DashboardSummary {
  totalServices: number;
  healthyServices: number;
  activeErrors: number;
  lastBackupStatus: BackupStatus;
  recentLogs: LogEntry[];
}
