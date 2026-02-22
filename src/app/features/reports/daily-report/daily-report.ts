// // src/app/features/reports/daily-report/daily-report.component.ts

// import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
// import { CommonModule } from '@angular/common';

// import { ToastService, AuthService, ReportService } from '../../../core/services/index';
// import { DailyReport as DailyReportModel, BeneficiaryServed } from '../../../core/models/report.model';
// import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
// import { ExportButton } from '../../../shared/components/export-button/export-button.component';
// import { environment } from '@environments/environment';

// type BeneficiaryTab = 'scheduled' | 'extra';

// @Component({
//   selector: 'app-daily-report',
//   standalone: true,
//   imports: [CommonModule, LoadingSpinner, ExportButton],
//   templateUrl: './daily-report.html',
//   styleUrls: ['./daily-report.scss'],
//   changeDetection: ChangeDetectionStrategy.OnPush,
// })
// export class DailyReport  implements OnInit {
//   private reportService = inject(ReportService);
//   private authService = inject(AuthService);
//   private toastService = inject(ToastService);

//   // ── State signals ──────────────────────────────────────────────
//   selectedDate = signal<string>(this.todayDate());
//   report = signal<DailyReportModel | null>(null);
//   loading = signal(false);
//   running = signal(false); // manual report generation

//   // ── Beneficiaries tab ──────────────────────────────────────────
//   activeBeneficiaryTab = signal<BeneficiaryTab>('scheduled');

//   // ── Role checks ────────────────────────────────────────────────
//   isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');

//   // ── Export computed properties ─────────────────────────────────
//   exportUrl = computed(() =>
//     `${environment.apiUrl}/exports/reports/daily/${this.selectedDate()}`
//   );

//   exportFilename = computed(() =>
//     `daily-report-${this.selectedDate()}.xlsx`
//   );

//   // ── Computed beneficiaries list ────────────────────────────────
//   displayedBeneficiaries = computed(() => {
//     const r = this.report();
//     if (!r) return [];
//     const tab = this.activeBeneficiaryTab();

//     const data= tab === 'scheduled'
//       ? r.beneficiariesServed.scheduled
//       : r.beneficiariesServed.extra;
//         console.log('TAB:', tab, data);

//       return data;
//   });

//   ngOnInit(): void {
//     this.loadReport();
//   }

//   // ── Date helpers ───────────────────────────────────────────────
//   todayDate(): string {
//     return new Date().toISOString().split('T')[0];
//   }

//   onDateChange(date: string): void {
//     this.selectedDate.set(date);
//     this.loadReport();
//   }

//   // ── Load report ────────────────────────────────────────────────
//   loadReport(): void {
//     this.loading.set(true);
//     this.reportService.getDailyReport(this.selectedDate()).subscribe({
//       next: (res) => {
//         this.report.set(res.data);
//         this.loading.set(false);
//       },
//       error: () => {
//         this.toastService.error('فشل تحميل التقرير. حاول مرة أخرى.');
//         this.loading.set(false);
//       },
//     });
//   }

//   // ── Manual report generation (admin only) ──────────────────────
//   onRunReport(): void {
//     if (!confirm('هل تريد إعادة تشغيل التقرير لهذا اليوم؟')) return;

//     this.running.set(true);
//     this.reportService.runDailyReport(this.selectedDate()).subscribe({
//       next: () => {
//         this.toastService.success('تم تشغيل التقرير بنجاح');
//         this.running.set(false);
//         this.loadReport(); // reload
//       },
//       error: () => {
//         this.toastService.error('فشل تشغيل التقرير. حاول مرة أخرى.');
//         this.running.set(false);
//       },
//     });
//   }

//   // ── Tab navigation ─────────────────────────────────────────────
//   setBeneficiaryTab(tab: BeneficiaryTab): void {
//     this.activeBeneficiaryTab.set(tab);
//   }

//   // ── Helpers ────────────────────────────────────────────────────
//   formatAmount(amount: number): string {
//     return amount.toLocaleString('ar-EG', { minimumFractionDigits: 2 });
//   }

//   formatDate(date: string): string {
//     const d = new Date(date);
//     return d.toLocaleDateString('ar-EG', {
//       weekday: 'long',
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric',
//     });
//   }

//   getBalanceClass(balance: number): string {
//     if (balance > 0) return 'positive';
//     if (balance < 0) return 'negative';
//     return 'zero';
//   }

//   trackById(_: number, item: BeneficiaryServed): string {
//     return item.id;
//   }
// }
// src/app/features/reports/daily-report/daily-report.component.ts

import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ToastService } from '../../../core/services/toast.service';
import { AuthService,ReportService }  from '../../../core/services/index';
import { DailyReport as DailyReportModel, BeneficiaryServed } from '../../../core/models/report.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { ExportButton }  from '../../../shared/components/export-button/export-button.component';
import { environment }   from '@environments/environment.prod';

type BeneficiaryTab = 'kitchen' | 'extra' | 'home';// كان 'scheduled' → أصبح 'kitchen'

@Component({
  selector: 'app-daily-report',
  standalone: true,
  imports: [CommonModule, LoadingSpinner, ExportButton],
  templateUrl: './daily-report.html',
  styleUrls: ['./daily-report.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyReport implements OnInit {
  private reportService = inject(ReportService);
  private authService   = inject(AuthService);
  private toastService  = inject(ToastService);

  selectedDate = signal<string>(this.todayDate());
  report       = signal<DailyReportModel | null>(null);
  loading      = signal(false);
  running      = signal(false);

  activeBeneficiaryTab = signal<BeneficiaryTab>('kitchen');

  isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');

  exportUrl = computed(() =>
    `${environment.apiUrl}/exports/reports/daily/${this.selectedDate()}`
  );
  exportFilename = computed(() => `daily-report-${this.selectedDate()}.xlsx`);

  // المستفيدون المعروضون حسب التاب الفعّال
displayedBeneficiaries = computed(() => {
  const r   = this.report();
  const tab = this.activeBeneficiaryTab();
  if (!r) return [];
  if (tab === 'kitchen') return r.beneficiariesServed.kitchen;
  if (tab === 'home')    return r.beneficiariesServed.home;
  return r.beneficiariesServed.extra;
});
  ngOnInit(): void { this.loadReport(); }

  todayDate(): string { return new Date().toISOString().split('T')[0]; }

  onDateChange(date: string): void { this.selectedDate.set(date); this.loadReport(); }

  loadReport(): void {
    this.loading.set(true);
    this.reportService.getDailyReport(this.selectedDate()).subscribe({
      next: (res) => { this.report.set(res.data); this.loading.set(false); },
      error: () => { this.toastService.error('فشل تحميل التقرير.'); this.loading.set(false); },
    });
  }

  onRunReport(): void {
    if (!confirm('هل تريد إعادة تشغيل التقرير لهذا اليوم؟')) return;
    this.running.set(true);
    this.reportService.runDailyReport(this.selectedDate()).subscribe({
      next: () => { this.toastService.success('تم تشغيل التقرير بنجاح'); this.running.set(false); this.loadReport(); },
      error: () => { this.toastService.error('فشل تشغيل التقرير.'); this.running.set(false); },
    });
  }

  setBeneficiaryTab(tab: BeneficiaryTab): void { this.activeBeneficiaryTab.set(tab); }

  formatAmount(amount: number): string {
    return amount.toLocaleString('ar-EG', { minimumFractionDigits: 0 });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('ar-EG', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  getBalanceClass(balance: number): string {
    return balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'zero';
  }

  trackById(_: number, item: BeneficiaryServed): string { return item.id; }
}
