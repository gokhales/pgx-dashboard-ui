import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import {
  MetricsService, SummaryCards, StageCount, AgingBucket,
  DailyThroughput, PanelBreakdown, BatchTurnaround
} from './metrics.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  loading = true;
  error = '';
  lastUpdated = new Date();

  summary?: SummaryCards;
  stages: StageCount[] = [];
  aging: AgingBucket[] = [];
  throughput: DailyThroughput[] = [];
  panels: PanelBreakdown[] = [];
  batches: BatchTurnaround[] = [];

  constructor(private metrics: MetricsService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      summary: this.metrics.summary(),
      stages: this.metrics.inProcessByStatus(),
      aging: this.metrics.aging(),
      throughput: this.metrics.throughput(),
      panels: this.metrics.panelBreakdown(),
      batches: this.metrics.batchTurnaround()
    }).subscribe({
      next: r => {
        this.summary = r.summary;
        this.stages = r.stages;
        this.aging = r.aging;
        this.throughput = r.throughput;
        this.panels = r.panels;
        this.batches = r.batches;
        this.lastUpdated = new Date();
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not reach the API at http://localhost:5183. Is it running?';
        this.loading = false;
      }
    });
  }

  // --- chart helpers ---------------------------------------------------
  get maxStage(): number { return Math.max(1, ...this.stages.map(s => s.count)); }
  get maxAging(): number { return Math.max(1, ...this.aging.map(a => a.count)); }
  get maxThroughput(): number { return Math.max(1, ...this.throughput.map(t => t.reported)); }
  get maxPanel(): number {
    return Math.max(1, ...this.panels.map(p => p.inProcess + p.reported));
  }

  pct(value: number, max: number): number { return Math.round((value / max) * 100); }

  shortDate(d: string): string {
    return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  dueClass(days: number): string {
    if (days < 0) return 'overdue';
    if (days <= 1) return 'due-soon';
    return 'on-track';
  }
}
