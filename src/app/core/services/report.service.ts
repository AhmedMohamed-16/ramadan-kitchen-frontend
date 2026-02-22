// src/app/features/reports/services/report.service.ts

import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ApiService } from './api.service';
import { ApiResponse ,DailyReport, PeriodReport} from '../models/index';
import { environment } from '@environments/environment.prod';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private api = inject(ApiService);
  private http = inject(HttpClient);

  // ── Daily report ───────────────────────────────────────────────
  getDailyReport(date: string): Observable<ApiResponse<DailyReport>> {
    return this.api.get<ApiResponse<DailyReport>>(`/reports/daily/${date}`);
  }

  exportDailyReport(date: string): Observable<Blob> {
    const url = `${environment.apiUrl}/exports/reports/daily/${date}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  // ── Period report ──────────────────────────────────────────────
  getPeriodReport(
    startDate: string,
    endDate: string
  ): Observable<ApiResponse<PeriodReport>> {
    return this.api.get<ApiResponse<PeriodReport>>('/reports/period', {
      startDate,
      endDate,
    });
  }

  exportPeriodReport(startDate: string, endDate: string): Observable<Blob> {
    const url = `${environment.apiUrl}/exports/reports/period?startDate=${startDate}&endDate=${endDate}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  // ── Manual report generation (admin only) ─────────────────────
  runDailyReport(date: string): Observable<ApiResponse<any>> {
    return this.api.post(`/reports/daily/${date}/run`, {});
  }
}
