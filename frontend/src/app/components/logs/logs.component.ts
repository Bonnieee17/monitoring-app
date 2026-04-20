import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonitorService } from '../../services/monitor.service';
import { LogEntry, LogLevel } from '../../models/monitor.models';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.css']
})
export class LogsComponent implements OnInit {
  loading = true;
  allLogs: LogEntry[] = [];
  filterLevel: string = 'ALL';
  filterService: string = 'ALL';
  searchText: string = '';

  levels = ['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'];

  get services(): string[] {
    const set = new Set(this.allLogs.map(l => l.service));
    return ['ALL', ...Array.from(set).sort()];
  }

  get filtered(): LogEntry[] {
    return this.allLogs.filter(log => {
      const levelOk   = this.filterLevel   === 'ALL' || log.level   === this.filterLevel;
      const serviceOk = this.filterService === 'ALL' || log.service === this.filterService;
      const searchOk  = !this.searchText   || log.message.toLowerCase().includes(this.searchText.toLowerCase());
      return levelOk && serviceOk && searchOk;
    });
  }

  constructor(private monitor: MonitorService) {}

  ngOnInit(): void {
    this.monitor.getLogs().subscribe({
      next: logs => { this.allLogs = logs; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  refresh(): void {
    this.loading = true;
    this.monitor.getLogs().subscribe({
      next: logs => { this.allLogs = logs; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString();
  }
}
