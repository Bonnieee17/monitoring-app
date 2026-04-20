import { Injectable } from '@angular/core';
import { Observable, of, interval, switchMap, startWith, shareReplay, catchError } from 'rxjs';
import { ApiService } from './api.service';
import {
  LogEntry, HealthCheck, ErrorReport,
  BackupJob, SystemMetrics
} from '../models/monitor.models';
import {
  generateLogs,
  generateHealthChecks,
  generateErrors,
  generateBackups,
  generateMetricsHistory,
  randInt
} from './mock-data';

@Injectable({ providedIn: 'root' })
export class MonitorService {
  private fallbackLogs = generateLogs(60);
  private fallbackHealth = generateHealthChecks();
  private fallbackErrors = generateErrors();
  private fallbackBackups = generateBackups();
  private fallbackMetrics = generateMetricsHistory(24);

  constructor(private api: ApiService) {}

  private refreshFallbackHealth(): HealthCheck[] {
    this.fallbackHealth = this.fallbackHealth.map(entry => {
      const jitter = randInt(-30, 30);
      const responseTime = Math.max(1, entry.responseTime + jitter);
      const uptime = Math.min(100, Math.max(90, entry.uptime + randInt(-1, 1)));
      const status = responseTime > 250 ? (Math.random() > 0.6 ? 'down' : 'degraded') : entry.status;

      return {
        ...entry,
        responseTime,
        uptime,
        status,
        lastChecked: new Date().toISOString(),
        message: status === 'down' ? 'Connection refused' : status === 'degraded' ? 'Slow response' : 'OK'
      };
    });

    return this.fallbackHealth;
  }

  // ── Logs ──────────────────────────────────────────────────
  getLogs(): Observable<LogEntry[]> {
    return this.api.get<LogEntry[]>('/logs').pipe(
      catchError(() => of(this.fallbackLogs))
    );
  }

  // One-time health check for initial load
  getHealth(): Observable<HealthCheck[]> {
    return this.api.get<HealthCheck[]>('/health').pipe(
      catchError(() => of(this.refreshFallbackHealth()))
    );
  }

  // Auto-refresh every 10s
  getLiveHealth(): Observable<HealthCheck[]> {
    return interval(10000).pipe(
      startWith(0),
      switchMap(() => this.api.get<HealthCheck[]>('/health').pipe(
        catchError(() => of(this.refreshFallbackHealth()))
      )),
      shareReplay(1)
    );
  }

  getMetrics(): Observable<SystemMetrics[]> {
    return this.api.get<SystemMetrics[]>('/health/metrics').pipe(
      catchError(() => of(this.fallbackMetrics))
    );
  }

  // ── Errors ────────────────────────────────────────────────
  getErrors(): Observable<ErrorReport[]> {
    return this.api.get<ErrorReport[]>('/errors').pipe(
      catchError(() => of(this.fallbackErrors))
    );
  }

  toggleResolveError(id: string): Observable<ErrorReport> {
    return this.api.patch<ErrorReport>(`/errors/${id}/resolve`).pipe(
      catchError(() => {
        const error = this.fallbackErrors.find(e => e.id === id);
        if (!error) {
          throw new Error('Error not found');
        }
        error.resolved = !error.resolved;
        return of(error);
      })
    );
  }

  // ── Backups ───────────────────────────────────────────────
  getBackups(): Observable<BackupJob[]> {
    return this.api.get<BackupJob[]>('/backups').pipe(
      catchError(() => of(this.fallbackBackups))
    );
  }

  triggerBackup(id: string): Observable<BackupJob> {
    return this.api.post<BackupJob>(`/backups/${id}/trigger`).pipe(
      catchError(() => {
        const job = this.fallbackBackups.find(b => b.id === id);
        if (!job) {
          throw new Error('Backup job not found');
        }

        job.status = 'running';
        job.startedAt = new Date().toISOString();
        job.completedAt = undefined;

        setTimeout(() => {
          job.status = 'success';
          job.completedAt = new Date().toISOString();
          job.sizeBytes = randInt(100_000_000, 2_000_000_000);
        }, 5000);

        return of(job);
      })
    );
  }
}
