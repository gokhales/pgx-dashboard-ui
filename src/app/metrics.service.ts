import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = 'http://localhost:5183/api/metrics';

export interface SummaryCards {
  activeLabNumbers: number;
  activeBatches: number;
  inProcessSamples: number;
  reportedToday: number;
  awaitingSignOut: number;
  overdueSamples: number;
  tatCompliancePct: number;
  avgTatDays: number;
  reportsWithUnrecoverableDate: number;
}

export interface StageCount { stage: string; count: number; }
export interface AgingBucket { bucket: string; count: number; }
export interface DailyThroughput { date: string; reported: number; }
export interface PanelBreakdown { panel: string; inProcess: number; reported: number; }
export interface BatchTurnaround {
  batchId: number;
  batchCreatedDate: string;
  batchFileName: string;
  earliestDueDate: string;
  sampleCount: number;
  daysUntilDue: number;
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  constructor(private http: HttpClient) {}

  summary(): Observable<SummaryCards> { return this.http.get<SummaryCards>(`${API}/summary`); }
  inProcessByStatus(): Observable<StageCount[]> { return this.http.get<StageCount[]>(`${API}/in-process-by-status`); }
  aging(): Observable<AgingBucket[]> { return this.http.get<AgingBucket[]>(`${API}/aging`); }
  throughput(): Observable<DailyThroughput[]> { return this.http.get<DailyThroughput[]>(`${API}/throughput`); }
  panelBreakdown(): Observable<PanelBreakdown[]> { return this.http.get<PanelBreakdown[]>(`${API}/panel-breakdown`); }
  batchTurnaround(): Observable<BatchTurnaround[]> { return this.http.get<BatchTurnaround[]>(`${API}/batch-turnaround`); }
}
