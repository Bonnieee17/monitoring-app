import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonitorService } from '../../services/monitor.service';
import { BackupJob } from '../../models/monitor.models';

@Component({
  selector: 'app-backup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './backup.component.html',
  styleUrls: ['./backup.component.css']
})
export class BackupComponent implements OnInit {
  loading = true;
  backups: BackupJob[] = [];
  triggering: Set<string> = new Set();

  get successful(): number { return this.backups.filter(b => b.status === 'success').length; }
  get failed():     number { return this.backups.filter(b => b.status === 'failed').length; }
  get running():    number { return this.backups.filter(b => b.status === 'running').length; }

  get totalSize(): string {
    const bytes = this.backups
      .filter(b => b.status === 'success')
      .reduce((acc, b) => acc + b.sizeBytes, 0);
    return this.formatBytes(bytes);
  }

  constructor(private monitor: MonitorService) {}

  ngOnInit(): void {
    this.monitor.getBackups().subscribe({
      next: b => { this.backups = b; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  trigger(job: BackupJob): void {
    if (job.status === 'running' || this.triggering.has(job.id)) return;
    this.triggering.add(job.id);
    this.monitor.triggerBackup(job.id).subscribe({
      next: updated => {
        const idx = this.backups.findIndex(b => b.id === job.id);
        if (idx !== -1) this.backups[idx] = updated;
        this.triggering.delete(job.id);
      },
      error: () => this.triggering.delete(job.id)
    });
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '—';
    const gb = bytes / 1_073_741_824;
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / 1_048_576;
    return `${mb.toFixed(1)} MB`;
  }

  formatDate(iso: string): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString();
  }

  duration(start: string, end?: string): string {
    if (!start || !end) return '—';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    const secs = Math.round(ms / 1000);
    if (secs < 60) return `${secs}s`;
    return `${Math.floor(secs / 60)}m ${secs % 60}s`;
  }

  statusIcon(s: string): string {
    const icons: Record<string, string> = {
      success: '✓', failed: '✗', running: '◌', pending: '○'
    };
    return icons[s] ?? '?';
  }
}
