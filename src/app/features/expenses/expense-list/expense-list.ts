// src/app/features/expenses/expense-list/expense-list.component.ts

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ExpenseService } from '../../../core/services/index';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Expense, ExpenseCategory, ExpenseFilters } from '../../../core/models/expense.model';
import { PaginationMeta } from '../../../core/models/api-response.model';

import { Pagination  } from '../../../shared/components/pagination/pagination';
import { LoadingSpinner  } from '../../../shared/components/loading-spinner/loading-spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ConfirmDialog  } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-expense-list',
  imports: [
    CommonModule,
    Pagination ,
    LoadingSpinner ,
    EmptyState ,
    ConfirmDialog ,
  ],
  templateUrl: './expense-list.html',
  styleUrls: ['./expense-list.scss'],
})
export class ExpenseList  implements OnInit {
  private expenseService = inject(ExpenseService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  // ── State signals ──────────────────────────────────────────────
  expenses = signal<Expense[]>([]);
  loading = signal(false);
  exporting = signal(false);
  deletingId = signal<string | null>(null);

  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);

  // ── Filters ────────────────────────────────────────────────────
  selectedCategory = signal<ExpenseCategory | ''>('');
  startDate = signal<string>('');
  endDate = signal<string>('');

  // ── Role checks ────────────────────────────────────────────────
  isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  canCreate = computed(() => {
    const role = this.authService.currentUser()?.role;
    return role === 'ADMIN' || role === 'ACCOUNTANT';
  });
  canDelete = computed(() => this.isAdmin());

  // ── Category options ───────────────────────────────────────────
  readonly categoryOptions: { value: ExpenseCategory | ''; label: string }[] = [
    { value: '', label: 'كل الفئات' },
    { value: 'FOOD', label: 'طعام' },
    { value: 'TRANSPORT', label: 'نقل' },
    { value: 'UTILITIES', label: 'خدمات' },
    { value: 'SUPPLIES', label: 'مستلزمات' },
    { value: 'MAINTENANCE', label: 'صيانة' },
    { value: 'OTHER', label: 'أخرى' },
  ];

  // ── Quick date ranges ──────────────────────────────────────────
  readonly quickRanges = [
    { label: 'اليوم', getValue: () => this.getDateRange('today') },
    { label: 'هذا الأسبوع', getValue: () => this.getDateRange('thisWeek') },
    { label: 'هذا الشهر', getValue: () => this.getDateRange('thisMonth') },
  ];

  // ── Computed ───────────────────────────────────────────────────
  hasActiveFilters = computed(
    () => !!this.selectedCategory() || !!this.startDate() || !!this.endDate()
  );

  ngOnInit(): void {
    // Default: this month
    const { start, end } = this.getDateRange('thisMonth');
    this.startDate.set(start);
    this.endDate.set(end);
    this.loadExpenses();
  }

  // ── Load expenses ──────────────────────────────────────────────
  loadExpenses(): void {
    this.loading.set(true);

    const filters: ExpenseFilters = {
      page: this.currentPage(),
      limit: 20,
    };

    const cat = this.selectedCategory();
    if (cat) filters.category = cat;

    const start = this.startDate();
    const end = this.endDate();
    if (start) filters.startDate = start;
    if (end) filters.endDate = end;

    this.expenseService.getAll(filters).subscribe({
      next: (res) => {
        this.expenses.set(res.data ?? []);
        if (res.meta) {
          this.totalPages.set(res.meta.totalPages);
          this.totalItems.set(res.meta.total);
        }
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل المصاريف. حاول مرة أخرى.');
        this.loading.set(false);
      },
    });
  }

  // ── Filters ────────────────────────────────────────────────────
  onCategoryFilter(cat: ExpenseCategory | ''): void {
    this.selectedCategory.set(cat);
    this.currentPage.set(1);
    this.loadExpenses();
  }

  onDateRangeChange(start: string, end: string): void {
    this.startDate.set(start);
    this.endDate.set(end);
    this.currentPage.set(1);
    this.loadExpenses();
  }

  setQuickRange(range: { start: string; end: string }): void {
    this.startDate.set(range.start);
    this.endDate.set(range.end);
    this.currentPage.set(1);
    this.loadExpenses();
  }

  clearFilters(): void {
    this.selectedCategory.set('');
    this.startDate.set('');
    this.endDate.set('');
    this.currentPage.set(1);
    this.loadExpenses();
  }

  // ── Pagination ─────────────────────────────────────────────────
  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadExpenses();
  }

  // ── Actions ────────────────────────────────────────────────────
  onCreate(): void {
    this.router.navigate(['/expenses', 'new']);
  }

  onEdit(expense: Expense): void {
    this.router.navigate(['/expenses', expense.id, 'edit']);
  }

  onDelete(expense: Expense): void {
    if (!confirm(`هل أنت متأكد من حذف المصروف "${expense.name}"؟`)) return;

    this.deletingId.set(expense.id);
    this.expenseService.delete(expense.id).subscribe({
      next: () => {
        this.toastService.success('تم حذف المصروف بنجاح');
        this.deletingId.set(null);
        this.loadExpenses();
      },
      error: () => {
        this.toastService.error('فشل الحذف. حاول مرة أخرى.');
        this.deletingId.set(null);
      },
    });
  }

  // ── Export ─────────────────────────────────────────────────────
  onExport(): void {
    this.exporting.set(true);

    const filters: ExpenseFilters = {};
    const cat = this.selectedCategory();
    if (cat) filters.category = cat;
    const start = this.startDate();
    const end = this.endDate();
    if (start) filters.startDate = start;
    if (end) filters.endDate = end;

    this.expenseService.exportExcel(filters).subscribe({
      next: (blob) => {
       const url = (window as any).URL.createObjectURL(blob);const a = document.createElement('a');
        a.href = url;
        a.download = `expenses-${start || 'all'}-${end || 'all'}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.toastService.success('تم تحميل الملف بنجاح');
      },
      error: () => {
        this.toastService.error('فشل التصدير. حاول مرة أخرى.');
        this.exporting.set(false);
      },
    });
  }

  // ── Helpers ────────────────────────────────────────────────────
  getCategoryLabel(cat: ExpenseCategory): string {
    return (
      this.categoryOptions.find((o) => o.value === cat)?.label ?? cat
    );
  }

  getCategoryClass(cat: ExpenseCategory): string {
    const map: Record<ExpenseCategory, string> = {
      FOOD: 'cat--food',
      TRANSPORT: 'cat--transport',
      UTILITIES: 'cat--utilities',
      SUPPLIES: 'cat--supplies',
      MAINTENANCE: 'cat--maintenance',
      OTHER: 'cat--other',
    };
    return map[cat] ?? '';
  }

  formatAmount(amount: number): string {
    return amount.toLocaleString('ar-EG', { minimumFractionDigits: 2 });
  }

  formatDate(date: string): string {
    // YYYY-MM-DD → readable Arabic
    const d = new Date(date);
    return d.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  // ── Quick date range helpers ───────────────────────────────────
  getDateRange(range: 'today' | 'thisWeek' | 'thisMonth'): {
    start: string;
    end: string;
  } {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    if (range === 'today') {
      return { start: todayStr, end: todayStr };
    }

    if (range === 'thisWeek') {
      // Sunday to Saturday
      const day = today.getDay();
      const sunday = new Date(today);
      sunday.setDate(today.getDate() - day);
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);

      return {
        start: sunday.toISOString().split('T')[0],
        end: saturday.toISOString().split('T')[0],
      };
    }

    if (range === 'thisMonth') {
      const firstDay = new Date(yyyy, today.getMonth(), 1);
      const lastDay = new Date(yyyy, today.getMonth() + 1, 0);
      return {
        start: firstDay.toISOString().split('T')[0],
        end: lastDay.toISOString().split('T')[0],
      };
    }

    return { start: '', end: '' };
  }

  trackById(_: number, item: Expense): string {
    return item.id;
  }
}
