// src/app/features/beneficiaries/beneficiary-list/beneficiary-list.component.ts

import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { BeneficiaryService } from '@core/services';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { LocationService } from '../../../core/services/location.service';
import { Beneficiary, MealType, BeneficiaryFilters } from '../../../core/models/beneficiary.model';
import { Location } from '../../../core/models/location.model';

import { SearchBar } from '../../../shared/components/search-bar/search-bar';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-beneficiary-list',
  imports: [
    CommonModule,
    RouterModule,
    SearchBar,
    Pagination,
    LoadingSpinner,
    EmptyState,
    ConfirmDialog,
  ],
  templateUrl: './beneficiary-list.html',
  styleUrls: ['./beneficiary-list.scss'],
})
export class BeneficiaryList implements OnInit, OnDestroy {
  private beneficiaryService = inject(BeneficiaryService);
  private locationService    = inject(LocationService);
  private authService        = inject(AuthService);
  private toastService       = inject(ToastService);
  private router             = inject(Router);
  private destroy$           = new Subject<void>();

  // ── State ──────────────────────────────────────────────────────
  beneficiaries  = signal<Beneficiary[]>([]);
  locations      = signal<Location[]>([]);
  loading        = signal(false);
  currentPage    = signal(1);
  totalPages     = signal(1);
  totalItems     = signal(0);

  // ── Filters ────────────────────────────────────────────────────
  searchTerm          = signal('');
  selectedLocationId  = signal('');
  selectedMealType    = signal<MealType | ''>('');  // بدل selectedNeedLevel
  selectedIsActive    = signal<boolean | null>(null);

  // ── Toggle status ──────────────────────────────────────────────
  togglingId = signal<string | null>(null);

  // ── Role checks ────────────────────────────────────────────────
  isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  isAdminOrAccountant = computed(() => {
    const role = this.authService.currentUser()?.role;
    return role === 'ADMIN' || role === 'ACCOUNTANT';
  });

  // mealType options بدل needLevels
  readonly mealTypeOptions: { value: MealType | ''; label: string }[] = [
    { value: '',        label: 'الكل' },
    { value: 'KITCHEN', label: '🍽️ مطبخ' },
    { value: 'HOME',    label: '🏠 بيت' },
  ];

  ngOnInit(): void {
    this.loadLocations();
    this.loadBeneficiaries();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Load ───────────────────────────────────────────────────────
  loadBeneficiaries(): void {
    this.loading.set(true);

    const filters: BeneficiaryFilters = {
      page:  this.currentPage(),
      limit: 20,
    };

    const search = this.searchTerm().trim();
    if (search)                                   filters.search     = search;
    if (this.selectedLocationId())                filters.locationId = this.selectedLocationId();
    if (this.selectedMealType())                  filters.mealType   = this.selectedMealType() as MealType;
    if (this.selectedIsActive() !== null)         filters.isActive   = this.selectedIsActive()!;

    this.beneficiaryService.getAll(filters).subscribe({
      next: (res) => {
        this.beneficiaries.set(res.data ?? []);
        if (res.meta) {
          this.totalPages.set(res.meta.totalPages);
          this.totalItems.set(res.meta.total);
        }
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل المستفيدين. حاول مرة أخرى.');
        this.loading.set(false);
      },
    });
  }

  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (res) => this.locations.set(res.data ?? []),
      error: () => {},
    });
  }

  // ── Search ─────────────────────────────────────────────────────
  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
    this.loadBeneficiaries();
  }

  // ── Filters ────────────────────────────────────────────────────
  onLocationFilter(locationId: string): void {
    this.selectedLocationId.set(locationId);
    this.currentPage.set(1);
    this.loadBeneficiaries();
  }

  onMealTypeFilter(mealType: MealType | ''): void {
    this.selectedMealType.set(mealType);
    this.currentPage.set(1);
    this.loadBeneficiaries();
  }

  onActiveFilter(value: boolean | null): void {
    this.selectedIsActive.set(value);
    this.currentPage.set(1);
    this.loadBeneficiaries();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedLocationId.set('');
    this.selectedMealType.set('');
    this.selectedIsActive.set(null);
    this.currentPage.set(1);
    this.loadBeneficiaries();
  }

  hasActiveFilters = computed(
    () =>
      !!this.searchTerm() ||
      !!this.selectedLocationId() ||
      !!this.selectedMealType() ||
      this.selectedIsActive() !== null
  );

  // ── Pagination ─────────────────────────────────────────────────
  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadBeneficiaries();
  }

  // ── Actions ────────────────────────────────────────────────────
  onEdit(beneficiary: Beneficiary): void {
    this.router.navigate(['/beneficiaries', beneficiary.id, 'edit']);
  }

  onViewSchedule(beneficiary: Beneficiary): void {
    // HOME مستفيدون لا يحتاجون جدولاً — لكن نبقي الزر ونوجّه للصفحة
    this.router.navigate(['/beneficiaries', beneficiary.id, 'schedule']);
  }

  onToggleStatus(beneficiary: Beneficiary): void {
    this.togglingId.set(beneficiary.id);
    const newStatus = !beneficiary.isActive;

    // Optimistic update
    this.beneficiaries.update((list) =>
      list.map((b) => (b.id === beneficiary.id ? { ...b, isActive: newStatus } : b))
    );

    this.beneficiaryService.toggleStatus(beneficiary.id, newStatus).subscribe({
      next: () => {
        this.togglingId.set(null);
        this.toastService.success(newStatus ? 'تم تفعيل المستفيد' : 'تم تعطيل المستفيد');
      },
      error: () => {
        // Revert
        this.beneficiaries.update((list) =>
          list.map((b) => (b.id === beneficiary.id ? { ...b, isActive: !newStatus } : b))
        );
        this.togglingId.set(null);
        this.toastService.error('فشل تحديث الحالة. حاول مرة أخرى.');
      },
    });
  }

  onCreate(): void {
    this.router.navigate(['/beneficiaries', 'new']);
  }

  // ── Helpers ────────────────────────────────────────────────────
  getMealTypeLabel(mealType: MealType): string {
    return mealType === 'KITCHEN' ? '🍽️ مطبخ' : '🏠 بيت';
  }

  getMealTypeClass(mealType: MealType): string {
    return mealType === 'KITCHEN' ? 'badge--kitchen' : 'badge--home';
  }

  /** عرض اسم الشهرة بجانب الاسم إذا وُجد */
  getDisplayName(b: Beneficiary): string {
    if (b.nickName) return `${b.fullName} (${b.nickName})`;
    return b.fullName;
  }

  trackById(_: number, item: Beneficiary): string {
    return item.id;
  }
}
