// src/app/features/dashboard/dashboard.component.ts

import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService, ReportService, BeneficiaryService, ToastService } from '../../core/services/index';
import { DailyReport as DailyReportModel } from '../../core/models/report.model';
import { LoadingSpinner } from '../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LoadingSpinner],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit {
  private authService        = inject(AuthService);
  private reportService      = inject(ReportService);
  private beneficiaryService = inject(BeneficiaryService);
  private toastService       = inject(ToastService);
  private router             = inject(Router);

  selectedDate             = signal<string>(this.todayDate());
  report                   = signal<DailyReportModel | null>(null);
  activeBeneficiariesCount = signal(0);
  loading                  = signal(false);

  currentUser = computed(() => this.authService.currentUser());
  isAdmin     = computed(() => this.authService.currentUser()?.role === 'ADMIN');

  // ── Financial (لم يتغير) ───────────────────────────────────────
  totalDonations = computed(() => this.report()?.financial.totalDonations ?? 0);
  donationCount  = computed(() => this.report()?.financial.donationCount  ?? 0);
  totalExpenses  = computed(() => this.report()?.financial.totalExpenses  ?? 0);
  expenseCount   = computed(() => this.report()?.financial.expenseCount   ?? 0);
  netBalance     = computed(() => this.report()?.financial.netBalance     ?? 0);

  // ── Distribution — تم تصحيحه ──────────────────────────────────
  // قبل: report()?.distribution.totalMealsServed  →  الآن: grandTotal
  mealsServed    = computed(() => this.report()?.grandTotal.totalMealsServed ?? 0);
  // قبل: report()?.distribution.deliveredCount     →  الآن: kitchen
  deliveredCount = computed(() => this.report()?.kitchen.deliveredCount      ?? 0);
  // قبل: report()?.distribution.plannedMeals       →  الآن: kitchen
  plannedMeals   = computed(() => this.report()?.kitchen.plannedMeals        ?? 0);
  distributionInitialized = computed(() => (this.report()?.kitchen.plannedMeals ?? 0) > 0);

  ngOnInit(): void {
    this.loadDashboard();
  }

  todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onDateChange(date: string): void {
    this.selectedDate.set(date);
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);

    this.reportService.getDailyReport(this.selectedDate()).subscribe({
      next: (res) => {
        this.report.set(res.data);
      },
      error: () => {
        this.toastService.error('فشل تحميل التقرير اليومي');
      },
    });

    this.beneficiaryService.getAll({ isActive: true, limit: 1 }).subscribe({
      next: (res) => {
        this.activeBeneficiariesCount.set(res.meta?.total ?? res.data?.length ?? 0);
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل عدد المستفيدين');
        this.loading.set(false);
      },
    });
  }

  goToDistribution(): void { this.router.navigate(['/distribution']); }
  goToDailyReport(): void  { this.router.navigate(['/reports/daily']); }
  goToAddExpense(): void   { this.router.navigate(['/expenses']); }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  formatNumber(num: number): string {
    return new Intl.NumberFormat('ar-EG').format(num);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  goToHomeDistribution(): void {
this.router.navigate(['/distribution/home', this.todayDate()]);
}

}

