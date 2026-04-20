import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MonitorService } from '../../services/monitor.service';
import {
  HealthCheck, ErrorReport, BackupJob,
  LogEntry, SystemMetrics
} from '../../models/monitor.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  loading = true;
  health: HealthCheck[] = [];
  errors: ErrorReport[] = [];
  backups: BackupJob[] = [];
  logs: LogEntry[] = [];
  metrics: SystemMetrics | null = null;

  get healthyCount(): number { return this.health.filter(h => h.status === 'healthy').length; }
  get downCount():    number { return this.health.filter(h => h.status === 'down').length; }
  get activeErrors(): number { return this.errors.filter(e => !e.resolved).length; }
  get criticalErrors(): number { return this.errors.filter(e => e.severity === 'critical' && !e.resolved).length; }
  get lastBackup(): BackupJob | null { return this.backups.find(b => b.status === 'success') ?? null; }
  get recentLogs(): LogEntry[] { return this.logs.slice(0, 6); }

  constructor(private monitor: MonitorService) {}

  ngOnInit(): void {
    // Initial data load
    forkJoin({
      health:  this.monitor.getHealth(),
      errors:  this.monitor.getErrors(),
      backups: this.monitor.getBackups(),
      logs:    this.monitor.getLogs(),
      metrics: this.monitor.getMetrics()
    }).subscribe({
      next: ({ health, errors, backups, logs, metrics }) => {
        this.health  = health;
        this.errors  = errors;
        this.backups = backups;
        this.logs    = logs;
        this.metrics = metrics[metrics.length - 1] ?? null;
        this.loading = false;

        // Set up live health updates after initial load
        this.monitor.getLiveHealth().subscribe(updatedHealth => {
          this.health = updatedHealth;
        });
      },
      error: () => { this.loading = false; }
    });
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '—';
    const gb = bytes / 1_073_741_824;
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / 1_048_576).toFixed(0)} MB`;
  }

  barWidth(val: number): string { return `${Math.min(val, 100)}%`; }

  barColor(val: number): string {
    if (val >= 85) return 'var(--red)';
    if (val >= 65) return 'var(--yellow)';
    return 'var(--green)';
  }
}
