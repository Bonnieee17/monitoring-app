import {
  LogEntry,
  HealthCheck,
  ErrorReport,
  BackupJob,
  SystemMetrics
} from '../models/monitor.models';

const SERVICES = ['api-gateway', 'auth-service', 'db-postgres', 'redis-cache', 'file-storage', 'notification-svc'];

function rand<T>(values: T[]): T {
  return values[Math.floor(Math.random() * values.length)];
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function genId(): string {
  return `id-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

function isoNow(offsetMs = 0): string {
  return new Date(Date.now() - offsetMs).toISOString();
}

const LOG_MESSAGES: Record<string, string[]> = {
  INFO: [
    'Request completed successfully',
    'Service started',
    'Config reload complete',
    'Cache hit ratio 94%',
    'Scheduled job executed'
  ],
  WARN: [
    'High memory usage detected',
    'Slow query response >500ms',
    'Retry attempt 2/3',
    'Rate limit threshold reached 80%'
  ],
  ERROR: [
    'Connection timeout to DB',
    'Authentication failed for user',
    'Disk write error /var/log',
    'Failed to send notification'
  ],
  DEBUG: [
    'Query params parsed',
    'Middleware chain complete',
    'JWT validation passed',
    'Socket connected: client-443'
  ]
};

const HEALTH_TEMPLATE: Array<Partial<HealthCheck>> = [
  {
    service: 'api-gateway',
    endpoint: 'https://api.internal/health',
    status: 'healthy',
    responseTime: 42,
    uptime: 99.98
  },
  {
    service: 'auth-service',
    endpoint: 'https://auth.internal/ping',
    status: 'healthy',
    responseTime: 87,
    uptime: 99.95
  },
  {
    service: 'db-postgres',
    endpoint: 'postgres://db:5432',
    status: 'degraded',
    responseTime: 340,
    uptime: 98.12
  },
  {
    service: 'redis-cache',
    endpoint: 'redis://cache:6379',
    status: 'healthy',
    responseTime: 3,
    uptime: 100
  },
  {
    service: 'file-storage',
    endpoint: 'https://storage.internal',
    status: 'down',
    responseTime: 0,
    uptime: 94.5
  },
  {
    service: 'notification-svc',
    endpoint: 'https://notify.internal/check',
    status: 'healthy',
    responseTime: 120,
    uptime: 99.7
  }
];

const ERROR_TEMPLATES = [
  {
    errorCode: 'ERR_DB_TIMEOUT',
    message: 'Database connection timed out after 30s',
    severity: 'high' as const,
    service: 'db-postgres'
  },
  {
    errorCode: 'ERR_AUTH_403',
    message: 'Unauthorized access attempt blocked',
    severity: 'medium' as const,
    service: 'auth-service'
  },
  {
    errorCode: 'ERR_DISK_FULL',
    message: '/var/log partition at 98% capacity',
    severity: 'critical' as const,
    service: 'file-storage'
  },
  {
    errorCode: 'ERR_RATE_LIMIT',
    message: 'Rate limit exceeded on /api/v2/upload',
    severity: 'low' as const,
    service: 'api-gateway'
  },
  {
    errorCode: 'ERR_NOTIFY_FAIL',
    message: 'SMTP relay refused connection',
    severity: 'medium' as const,
    service: 'notification-svc'
  },
  {
    errorCode: 'ERR_MEM_THRESHOLD',
    message: 'Memory usage exceeded 85% threshold',
    severity: 'high' as const,
    service: 'redis-cache'
  }
];

export function generateLogs(count = 40): LogEntry[] {
  const levels: LogEntry['level'][] = ['INFO', 'INFO', 'INFO', 'WARN', 'ERROR', 'DEBUG'];
  return Array.from({ length: count }, (_, i) => {
    const level = rand(levels);
    return {
      id: genId(),
      timestamp: isoNow(i * 15000),
      level,
      service: rand(SERVICES),
      message: rand(LOG_MESSAGES[level]),
      metadata: level === 'ERROR' ? { traceId: genId().slice(0, 8), retries: randInt(0, 3) } : undefined
    };
  }).reverse();
}

export function generateHealthChecks(): HealthCheck[] {
  return HEALTH_TEMPLATE.map(item => ({
    id: genId(),
    lastChecked: isoNow(randInt(0, 60000)),
    message: item.status === 'down' ? 'Connection refused' : item.status === 'degraded' ? 'Slow response' : 'OK',
    service: item.service ?? 'unknown',
    endpoint: item.endpoint ?? 'unknown',
    responseTime: item.responseTime ?? 0,
    uptime: item.uptime ?? 0,
    status: item.status ?? 'healthy'
  }));
}

export function generateErrors(): ErrorReport[] {
  return ERROR_TEMPLATES.map((item, index) => ({
    id: genId(),
    timestamp: isoNow(index * 3600000),
    errorCode: item.errorCode,
    message: item.message,
    severity: item.severity,
    service: item.service,
    occurrences: randInt(1, 40),
    resolved: Math.random() > 0.55,
    stackTrace: item.severity === 'critical' ? `Error: ${item.message}\n    at handler (service.ts:42)\n    at next (middleware.ts:18)` : undefined
  }));
}

export function generateBackups(): BackupJob[] {
  return [
    {
      id: genId(),
      name: 'PostgreSQL Full Backup',
      status: 'success',
      startedAt: isoNow(7200000),
      completedAt: isoNow(5400000),
      sizeBytes: 2_147_483_648,
      target: 's3://backups/postgres',
      retention: '30 days',
      nextRun: isoNow(-86400000)
    },
    {
      id: genId(),
      name: 'Redis Snapshot',
      status: 'success',
      startedAt: isoNow(3600000),
      completedAt: isoNow(3300000),
      sizeBytes: 536_870_912,
      target: 's3://backups/redis',
      retention: '7 days',
      nextRun: isoNow(-3600000)
    },
    {
      id: genId(),
      name: 'Config & Secrets Backup',
      status: 'failed',
      startedAt: isoNow(86400000),
      completedAt: isoNow(85800000),
      sizeBytes: 0,
      target: 'vault://backup',
      retention: '365 days',
      nextRun: isoNow(-43200000)
    },
    {
      id: genId(),
      name: 'Logs Archive',
      status: 'pending',
      startedAt: '',
      completedAt: undefined,
      sizeBytes: 0,
      target: 's3://backups/logs',
      retention: '14 days',
      nextRun: isoNow(-1800000)
    },
    {
      id: genId(),
      name: 'Application Code Backup',
      status: 'pending',
      startedAt: '',
      completedAt: undefined,
      sizeBytes: 0,
      target: 's3://backups/code',
      retention: '30 days',
      nextRun: isoNow(-7200000)
    },
    {
      id: genId(),
      name: 'Database Incremental',
      status: 'success',
      startedAt: isoNow(1800000),
      completedAt: isoNow(1200000),
      sizeBytes: 1_073_741_824,
      target: 's3://backups/db-inc',
      retention: '7 days',
      nextRun: isoNow(-1800000)
    }
  ];
}

export function generateMetricsHistory(points = 24): SystemMetrics[] {
  return Array.from({ length: points }, (_, i) => ({
    cpu: randInt(20, 85),
    memory: randInt(40, 90),
    disk: randInt(55, 75),
    network: { in: randInt(10, 500), out: randInt(5, 200) },
    timestamp: isoNow((points - i) * 30000)
  }));
}
