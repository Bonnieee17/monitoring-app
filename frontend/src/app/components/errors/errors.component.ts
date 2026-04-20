import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonitorService } from '../../services/monitor.service';
import { ErrorReport } from '../../models/monitor.models';

@Component({
  selector: 'app-errors',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './errors.component.html',
  styleUrls: ['./errors.component.css']
})
export class ErrorsComponent implements OnInit {
  loading = true;
  errors: ErrorReport[] = [];
  expanded: Set<string> = new Set();

  get active():   ErrorReport[] { return this.errors.filter(e => !e.resolved); }
  get resolved(): ErrorReport[] { return this.errors.filter(e => e.resolved); }
  get critical(): number { return this.errors.filter(e => e.severity === 'critical' && !e.resolved).length; }

  constructor(private monitor: MonitorService) {}

  ngOnInit(): void {
    this.monitor.getErrors().subscribe({
      next: e => { this.errors = e; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  toggle(id: string): void {
    this.expanded.has(id) ? this.expanded.delete(id) : this.expanded.add(id);
  }

  resolve(id: string): void {
    this.monitor.toggleResolveError(id).subscribe(updated => {
      const idx = this.errors.findIndex(e => e.id === id);
      if (idx !== -1) this.errors[idx] = updated;
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString();
  }

  severityOrder = ['critical', 'high', 'medium', 'low'];

  get sorted(): ErrorReport[] {
    return [...this.errors].sort((a, b) => {
      const ai = this.severityOrder.indexOf(a.severity);
      const bi = this.severityOrder.indexOf(b.severity);
      return ai - bi;
    });
  }
}
