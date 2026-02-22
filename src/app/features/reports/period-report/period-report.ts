// src/app/features/reports/period-report/period-report.component.ts

import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ToastService,
  AuthService,
  ReportService,
} from '../../../core/services/index';
import {
  PeriodReport as PeriodReportModel,
  TopBeneficiary,
} from '../../../core/models/report.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { ExportButton } from '../../../shared/components/export-button/export-button.component';
import { environment } from '@environments/environment.prod';

@Component({
  selector: 'app-period-report',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinner, ExportButton],
  templateUrl: './period-report.html',
  styleUrls: ['./period-report.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PeriodReport implements OnInit {
  private reportService = inject(ReportService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  // ── State signals ──────────────────────────────────────────────
  startDate = signal<string>(this.getDefaultStartDate());
  endDate = signal<string>(this.todayDate());
  report = signal<PeriodReportModel | null>(null);
  loading = signal(false);
  errorMessage = signal<string>('');

  // ── Role checks ────────────────────────────────────────────────
  isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');

  // ── Validation ─────────────────────────────────────────────────
  isValidRange = computed(() => {
    const start = new Date(this.startDate());
    const end = new Date(this.endDate());
    return start <= end;
  });

  // ── Export computed properties ─────────────────────────────────
  exportUrl = computed(() => {
    if (!this.isValidRange()) return '';
    return `${environment.apiUrl}/exports/reports/period?startDate=${this.startDate()}&endDate=${this.endDate()}`;
  });

  exportFilename = computed(() => {
    return `period-report-${this.startDate()}-${this.endDate()}.xlsx`;
  });

  ngOnInit(): void {
    this.loadReport();
  }

  // ── Date helpers ───────────────────────────────────────────────
  todayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  getDefaultStartDate(): string {
    // Default to start of current month
    const today = new Date();
    const first = new Date(today.getFullYear(), today.getMonth(), 1);
    return first.toISOString().split('T')[0];
  }

  // ── Quick range buttons ────────────────────────────────────────
  setThisWeek(): void {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysBack = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday = 1
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - daysBack);

    this.startDate.set(weekStart.toISOString().split('T')[0]);
    this.endDate.set(this.todayDate());
    this.loadReport();
  }

  setThisMonth(): void {
    const today = new Date();
    const first = new Date(today.getFullYear(), today.getMonth(), 1);

    this.startDate.set(first.toISOString().split('T')[0]);
    this.endDate.set(this.todayDate());
    this.loadReport();
  }

  setLastMonth(): void {
    const today = new Date();
    const lastMonthStart = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      1
    );
    const lastMonthEnd = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    );

    this.startDate.set(lastMonthStart.toISOString().split('T')[0]);
    this.endDate.set(lastMonthEnd.toISOString().split('T')[0]);
    this.loadReport();
  }

  // ── Load report ────────────────────────────────────────────────
  loadReport(): void {
    this.errorMessage.set('');

    if (!this.isValidRange()) {
      this.errorMessage.set('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
      return;
    }

    this.loading.set(true);
    this.reportService.getPeriodReport(this.startDate(), this.endDate()).subscribe({
      next: (res) => {
        this.report.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading period report:', err);
        this.toastService.error('فشل تحميل التقرير. حاول مرة أخرى.');
        this.loading.set(false);
      },
    });
  }

  // ── Sort beneficiaries ─────────────────────────────────────────
  getSortedBeneficiaries(): TopBeneficiary[] {
    const ben = this.report()?.beneficiaryActivity.topBeneficiaries ?? [];
    return [...ben].sort((a, b) => b.totalMeals - a.totalMeals);
  }

  // ── Format currency ───────────────────────────────────────────
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  // ── Format number ─────────────────────────────────────────────
  formatNumber(num: number): string {
    return new Intl.NumberFormat('ar-EG').format(num);
  }
}
