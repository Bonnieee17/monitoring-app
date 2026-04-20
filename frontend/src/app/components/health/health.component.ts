import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { MonitorService } from '../../services/monitor.service';
import { HealthCheck, SystemMetrics } from '../../models/monitor.models';

@Component({
  selector: 'app-health',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './health.component.html',
  styleUrls: ['./health.component.css']
})
export class HealthComponent implements OnInit, OnDestroy {
  loading = true;
  health: HealthCheck[] = [];
  metrics: SystemMetrics[] = [];
  private sub!: Subscription;

  get healthy():  number { return this.health.filter(h => h.status === 'healthy').length; }
  get degraded(): number { return this.health.filter(h => h.status === 'degraded').length; }
  get down():     number { return this.health.filter(h => h.status === 'down').length; }

  get avgUptime(): string {
    if (!this.health.length) return '0';
    const avg = this.health.reduce((a, h) => a + h.uptime, 0) / this.health.length;
    return avg.toFixed(2);
  }

  constructor(private monitor: MonitorService) {}

  ngOnInit(): void {
    this.sub = this.monitor.getLiveHealth().subscribe({
      next: h => { this.health = h; this.loading = false; }
    });
    this.monitor.getMetrics().subscribe(m => this.metrics = m);
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  statusIcon(s: string): string {
    return s === 'healthy' ? '✓' : s === 'degraded' ? '△' : '✗';
  }

  uptimeBar(uptime: number): string { return `${Math.min(uptime, 100)}%`; }

  uptimeColor(uptime: number): string {
    if (uptime >= 99) return 'var(--green)';
    if (uptime >= 95) return 'var(--yellow)';
    return 'var(--red)';
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString();
  }
}
