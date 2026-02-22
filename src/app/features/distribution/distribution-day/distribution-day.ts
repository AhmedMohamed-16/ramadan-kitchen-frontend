// // src/app/features/distribution/distribution-day/distribution-day.component.ts

// import {
//   Component,
//   OnInit,
//   OnDestroy,
//   inject,
//   signal,
//   computed,
// } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
// import { ExtraMeals } from '../extra-meals/extra-meals';
// import { DistributionService, LocationService } from '../../../core/services/index';
// import { ToastService } from '../../../core/services/toast.service';
// import {
//   Allocation,
//   AllocationStatus,
//   DistributionDay as DistributionDayModel,
//   DistributionSummary,
//   DistributionFilters,
// } from '../../../core/models/index';
// import { Location } from '../../../core/models/location.model';
// import { NeedLevel } from '../../../core/models/beneficiary.model';
// import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';

// @Component({
//   selector: 'app-distribution-day',
//   standalone: true,
//   imports: [
//     CommonModule,
//     FormsModule,
//     ReactiveFormsModule,
//     LoadingSpinner, ExtraMeals
//   ],
//   templateUrl: './distribution-day.html',
//   styleUrls: ['./distribution-day.scss'],
// })
// export class DistributionDay implements OnInit, OnDestroy {
//   private distributionService = inject(DistributionService);
//   private locationService = inject(LocationService);
//   private toastService = inject(ToastService);
//   private fb = inject(FormBuilder);
//   private destroy$ = new Subject<void>();

//   // ── Date state (default: today) ───────────────────────────────
//   selectedDate = signal<string>(this.todayDate());

//   // ── Distribution state ────────────────────────────────────────
//   distributionDay = signal<DistributionDayModel | null>(null);
//   allocations = signal<Allocation[]>([]);
//   summary = signal<DistributionSummary | null>(null);

//   // ── Loading states ────────────────────────────────────────────
//   pageLoading = signal(false);
//   initializing = signal(false);
//   summaryLoading = signal(false);
//   updatingId = signal<string | null>(null);
//   extraMealsOpen = signal(false);

//   // ── Search & filters ──────────────────────────────────────────
//   searchTerm = signal('');
//   selectedLocationId = signal('');
//   selectedStatus = signal<AllocationStatus | ''>('');

//   // ── Locations for filter ──────────────────────────────────────
//   locations = signal<Location[]>([]);

//   // ── Search input subject for debounce ─────────────────────────
//   private searchSubject = new Subject<string>();

//   // ── Quick update modal ────────────────────────────────────────
//   modalOpen = signal(false);
//   modalAllocation = signal<Allocation | null>(null);
//   modalSaving = signal(false);

//   modalForm: FormGroup = this.fb.group({
//     received: [false],
//     mealsDelivered: [0, [Validators.required, Validators.min(0), Validators.max(10)]],
//     notes: [''],
//   });

//   // ── Computed: is distribution initialized ─────────────────────
//   isInitialized = computed(() => this.distributionDay() !== null);

//   // ── Computed: filtered allocations (client-side status filter) ─
//   filteredAllocations = computed(() => {
//     const status = this.selectedStatus();
//     const all = this.allocations();
//     if (!status) return all;
//     return all.filter((a) => a.status === status);
//   });

//   // ── FIX: Computed summary — derive from local allocations ──────
//   // This is now the single source of truth for the summary bar.
//   // It uses the local `allocations` signal which is always up-to-date
//   // after optimistic updates, so the counts reflect reality immediately.
//   localSummary = computed(() => {
//     const all = this.allocations();
//     const delivered = all.filter((a) => a.status === 'DELIVERED').length;
//     const absent = all.filter((a) => a.status === 'ABSENT').length;
//     const partial = all.filter((a) => a.status === 'PARTIAL').length;
//     const pending = all.filter((a) => a.status === 'PENDING').length;
//     return {
//       total: all.length,
//       delivered,
//       absentCount: absent, // matches template binding {{ localSummary().absentCount }}
//       pending,
//       partial,
//     };
//   });

//   ngOnInit(): void {
//     this.loadLocations();
//     this.setupSearchDebounce();
//     this.loadDistribution();
//   }

//   ngOnDestroy(): void {
//     this.destroy$.next();
//     this.destroy$.complete();
//   }

//   // ── Date helpers ──────────────────────────────────────────────
//   todayDate(): string {
//     return new Date().toISOString().split('T')[0];
//   }

//   onDateChange(date: string): void {
//     this.selectedDate.set(date);
//     this.distributionDay.set(null);
//     this.allocations.set([]);
//     this.summary.set(null);
//     this.searchTerm.set('');
//     this.selectedStatus.set('');
//     this.loadDistribution();
//   }

//   // ── FIX: normalize allocations from server ─────────────────────
//   // The server may not return a `status` field — it stores `received`
//   // and `mealsDelivered`. We derive status on the client side so all
//   // computed signals and UI always have a consistent value.
//   private normalizeAllocation(a: Allocation): Allocation {
//     // If status already set by server, trust it; otherwise derive it.
//     if (a.status) return a;

//     let status: AllocationStatus = 'PENDING';
//     if (a.received) {
//       const planned = a.plannedMeals ?? a.beneficiary?.maxMealsPerDay ?? 1;
//       status = a.mealsDelivered >= planned ? 'DELIVERED' : 'PARTIAL';
//     } else if (a.mealsDelivered === 0 && !a.received) {
//       // Only mark ABSENT if it was explicitly updated (not just default state).
//       // We keep PENDING as the default. The explicit absent action will set status.
//       status = 'PENDING';
//     }
//     return { ...a, status };
//   }

//   // Helper: derive status from fields (used during optimistic + server apply)
//   private deriveStatus(received: boolean, mealsDelivered: number, plannedMeals: number): AllocationStatus {
//     if (!received) {
//       // mealsDelivered === 0 after explicit absent action → ABSENT
//       // We pass status directly in optimistic update, so this is a fallback.
//       return mealsDelivered === 0 ? 'ABSENT' : 'PENDING';
//     }
//     return mealsDelivered >= plannedMeals ? 'DELIVERED' : 'PARTIAL';
//   }

//   // ── Load distribution ─────────────────────────────────────────
//   loadDistribution(): void {
//     this.pageLoading.set(true);
//     const date = this.selectedDate();
//     const params: { search?: string; locationId?: string } = {};
//     const search = this.searchTerm().trim();
//     if (search) params.search = search;
//     const locationId = this.selectedLocationId();
//     if (locationId) params.locationId = locationId;

//     this.distributionService.getDistribution(date, params).subscribe({
//       next: (res) => {
//         this.distributionDay.set(res.data.distributionDay);
//         // Normalize all allocations to ensure status is always present
//         const normalized = (res.data.allocations ?? []).map((a) => this.normalizeAllocation(a));
//         this.allocations.set(normalized);
//         this.pageLoading.set(false);
//         if (res.data.distributionDay) {
//           this.loadSummary();
//         }
//       },
//       error: () => {
//         this.toastService.error('فشل تحميل بيانات التوزيع.');
//         this.pageLoading.set(false);
//       },
//     });
//   }

//   // ── Load summary stats ────────────────────────────────────────
//   loadSummary(): void {
//     this.summaryLoading.set(true);
//     this.distributionService.getSummary(this.selectedDate()).subscribe({
//       next: (res) => {
//         this.summary.set(res.data);
//         this.summaryLoading.set(false);
//       },
//       error: () => this.summaryLoading.set(false),
//     });
//   }

//   // ── Load locations for filter dropdown ────────────────────────
//   loadLocations(): void {
//     this.locationService.getAll().subscribe({
//       next: (res) => this.locations.set(res.data ?? []),
//       error: () => {},
//     });
//   }

//   // ── Search debounce ───────────────────────────────────────────
//   setupSearchDebounce(): void {
//     this.searchSubject
//       .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
//       .subscribe((term) => {
//         this.searchTerm.set(term);
//         this.loadDistribution();
//       });
//   }

//   onSearchInput(value: string): void {
//     this.searchSubject.next(value);
//   }

//   clearSearch(): void {
//     this.searchTerm.set('');
//     this.loadDistribution();
//   }

//   // ── Filters ───────────────────────────────────────────────────
//   onLocationFilter(locationId: string): void {
//     this.selectedLocationId.set(locationId);
//     this.loadDistribution();
//   }

//   onStatusFilter(status: AllocationStatus | ''): void {
//     this.selectedStatus.set(status);
//     // Status filter is client-side — no API call needed
//   }

//   // ── Initialize distribution ───────────────────────────────────
//   onInitialize(): void {
//     this.initializing.set(true);
//     this.distributionService.initDistribution(this.selectedDate()).subscribe({
//       next: (res) => {
//         this.distributionDay.set(res.data.distributionDay);
//         const normalized = (res.data.allocations ?? []).map((a) => this.normalizeAllocation(a));
//         this.allocations.set(normalized);
//         this.initializing.set(false);
//         this.toastService.success('تم تهيئة التوزيع بنجاح');
//         this.loadSummary();
//       },
//       error: () => {
//         this.toastService.error('فشل تهيئة التوزيع. حاول مرة أخرى.');
//         this.initializing.set(false);
//       },
//     });
//   }

//   // ── FIX: Quick mark delivered ─────────────────────────────────
//   // We now pass the target status explicitly to optimisticUpdate,
//   // so the card class and label change immediately on tap.
//   onMarkDelivered(allocation: Allocation, event: Event): void {
//     event.stopPropagation();
//     if (this.updatingId() === allocation.id) return;

//     const planned = allocation.plannedMeals ?? allocation.beneficiary?.maxMealsPerDay ?? 1;
//     const payload = {
//       received: true,
//       mealsDelivered: planned,
//       notes: allocation.notes ?? '',
//     };

//     // Optimistically mark as DELIVERED immediately
//     this.optimisticUpdate(allocation, 'DELIVERED', planned);

//     this.distributionService.updateAllocation(allocation.id, payload).subscribe({
//       next: (res) => {
//         // Normalize server response so status is always present
//         this.applyAllocationUpdate(res.data, 'DELIVERED', planned);
//         this.updatingId.set(null);
//         this.loadSummary();
//       },
//       error: () => {
//         this.revertAllocationUpdate(allocation);
//         this.updatingId.set(null);
//         this.toastService.error('فشل التحديث. حاول مرة أخرى.');
//       },
//     });
//   }

//   // ── FIX: Quick mark absent ────────────────────────────────────
//   onMarkAbsent(allocation: Allocation, event: Event): void {
//     event.stopPropagation();
//     if (this.updatingId() === allocation.id) return;

//     const payload = { received: false, mealsDelivered: 0, notes: allocation.notes ?? '' };

//     // Optimistically mark as ABSENT immediately
//     this.optimisticUpdate(allocation, 'ABSENT', 0);

//     this.distributionService.updateAllocation(allocation.id, payload).subscribe({
//       next: (res) => {
//         // Force ABSENT status on the response since server derives from `received: false`
//         this.applyAllocationUpdate(res.data, 'ABSENT', 0);
//         this.updatingId.set(null);
//         this.loadSummary();
//       },
//       error: () => {
//         this.revertAllocationUpdate(allocation);
//         this.updatingId.set(null);
//         this.toastService.error('فشل التحديث. حاول مرة أخرى.');
//       },
//     });
//   }

//   // ── FIX: optimistic update — mutates local signal immediately ──
//   private optimisticUpdate(
//     allocation: Allocation,
//     status: AllocationStatus,
//     mealsDelivered: number
//   ): void {
//     this.updatingId.set(allocation.id);
//     this.allocations.update((list) =>
//       list.map((a) =>
//         a.id === allocation.id
//           ? {
//               ...a,
//               status,                           // ← key fix: status set explicitly
//               received: status === 'DELIVERED' || status === 'PARTIAL',
//               mealsDelivered,
//             }
//           : a
//       )
//     );
//   }

//   // ── FIX: apply server response but keep status correct ─────────
//   // The server may return received/mealsDelivered without status.
//   // We override status with the known intended value.
//   private applyAllocationUpdate(
//     updated: Allocation,
//     intendedStatus: AllocationStatus,
//     mealsDelivered: number
//   ): void {
//     this.allocations.update((list) =>
//       list.map((a) =>
//         a.id === updated.id
//           ? {
//               ...updated,
//               status: updated.status ?? intendedStatus, // trust server status if present
//               mealsDelivered: updated.mealsDelivered ?? mealsDelivered,
//             }
//           : a
//       )
//     );
//   }

//   private revertAllocationUpdate(original: Allocation): void {
//     this.allocations.update((list) =>
//       list.map((a) => (a.id === original.id ? original : a))
//     );
//   }

//   // ── Modal: open ───────────────────────────────────────────────
//   onOpenModal(allocation: Allocation): void {
//     this.modalAllocation.set(allocation);
//     this.modalForm.patchValue({
//       received: allocation.received,
//       mealsDelivered: allocation.mealsDelivered,
//       notes: allocation.notes ?? '',
//     });
//     this.modalOpen.set(true);
//   }

//   // ── Modal: close ──────────────────────────────────────────────
//   onCloseModal(): void {
//     if (this.modalSaving()) return;
//     this.modalOpen.set(false);
//     this.modalAllocation.set(null);
//     this.modalForm.reset({ received: false, mealsDelivered: 0, notes: '' });
//   }

//   // ── Modal: save ───────────────────────────────────────────────
//   onSaveModal(): void {
//     const allocation = this.modalAllocation();
//     if (!allocation || this.modalForm.invalid) return;

//     this.modalSaving.set(true);
//     const { received, mealsDelivered, notes } = this.modalForm.value;

//     const rcvd = !!received;
//     const meals = Number(mealsDelivered);
//     const planned = allocation.plannedMeals ?? allocation.beneficiary?.maxMealsPerDay ?? 1;

//     // Derive what the status should be after save
//     let intendedStatus: AllocationStatus = 'PENDING';
//     if (rcvd) {
//       intendedStatus = meals >= planned ? 'DELIVERED' : 'PARTIAL';
//     } else {
//       intendedStatus = 'ABSENT';
//     }

//     const payload = { received: rcvd, mealsDelivered: meals, notes: notes ?? '' };

//     this.distributionService.updateAllocation(allocation.id, payload).subscribe({
//       next: (res) => {
//         this.applyAllocationUpdate(res.data, intendedStatus, meals);
//         this.modalSaving.set(false);
//         this.modalOpen.set(false);
//         this.modalAllocation.set(null);
//         this.toastService.success('تم تحديث الحالة بنجاح');
//         this.loadSummary();
//       },
//       error: () => {
//         this.toastService.error('فشل الحفظ. حاول مرة أخرى.');
//         this.modalSaving.set(false);
//       },
//     });
//   }

//   // ── Modal: received toggle changes meals delivered default ─────
//   onReceivedChange(received: boolean): void {
//     if (received && this.modalAllocation()) {
//       this.modalForm.patchValue({
//         mealsDelivered: this.modalAllocation()!.plannedMeals,
//       });
//     } else if (!received) {
//       this.modalForm.patchValue({ mealsDelivered: 0 });
//     }
//   }

//   // ── UI helpers ────────────────────────────────────────────────
//   getStatusClass(status: AllocationStatus): string {
//     return {
//       DELIVERED: 'card--delivered',
//       ABSENT: 'card--absent',
//       PENDING: 'card--pending',
//       PARTIAL: 'card--partial',
//     }[status] ?? '';
//   }

//   getStatusLabel(status: AllocationStatus): string {
//     return {
//       DELIVERED: '✓ تم',
//       ABSENT: '✗ غائب',
//       PENDING: 'معلّق',
//       PARTIAL: 'استلم عدد اقل',
//     }[status] ?? '';
//   }

//   getNeedLevelLabel(level: NeedLevel): string {
//     return { URGENT: 'عاجل', HIGH: 'عالٍ', MEDIUM: 'متوسط', LOW: 'منخفض' }[level] ?? level;
//   }

//   getNeedLevelClass(level: NeedLevel): string {
//     return {
//       URGENT: 'badge--urgent',
//       HIGH: 'badge--high',
//       MEDIUM: 'badge--medium',
//       LOW: 'badge--low',
//     }[level] ?? '';
//   }

//   trackById(_: number, item: Allocation): string {
//     return item.id;
//   }

//   onOpenExtraMeals(): void {
//     this.extraMealsOpen.set(true);
//   }

//   onCloseExtraMeals(): void {
//     this.extraMealsOpen.set(false);
//   }

//   onExtraMealsSaved(): void {
//     this.loadSummary();
//     this.loadDistribution();
//   }
// }
// src/app/features/distribution/distribution-day/distribution-day.component.ts

import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

import { ExtraMeals } from '../extra-meals/extra-meals';
 import { LocationService,DistributionService } from '../../../core/services/index';
import { ToastService } from '../../../core/services/toast.service';
import {
  Allocation,
  AllocationStatus,
  DistributionDay as DistributionDayModel,
  DistributionSummary,
  DistributionFilters,
} from '../../../core/models/distribution.model';
import { Location } from '../../../core/models/location.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-distribution-day',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LoadingSpinner, ExtraMeals],
  templateUrl: './distribution-day.html',
  styleUrls: ['./distribution-day.scss'],
})
export class DistributionDay implements OnInit, OnDestroy {
  private distributionService = inject(DistributionService);
  private locationService     = inject(LocationService);
  private toastService        = inject(ToastService);
  private fb                  = inject(FormBuilder);
  private destroy$            = new Subject<void>();

  // ── Date ──────────────────────────────────────────────────────
  selectedDate = signal<string>(this.todayDate());

  // ── Distribution state ────────────────────────────────────────
  distributionDay = signal<DistributionDayModel | null>(null);
  allocations     = signal<Allocation[]>([]);
  summary         = signal<DistributionSummary | null>(null);

  // ── Loading ───────────────────────────────────────────────────
  pageLoading    = signal(false);
  initializing   = signal(false);
  summaryLoading = signal(false);
  updatingId     = signal<string | null>(null);
  extraMealsOpen = signal(false);

  // ── Search & filters ──────────────────────────────────────────
  searchTerm         = signal('');
  selectedLocationId = signal('');
  selectedStatus     = signal<AllocationStatus | ''>('');

  locations = signal<Location[]>([]);
  private searchSubject = new Subject<string>();

  // ── Modal ─────────────────────────────────────────────────────
  modalOpen       = signal(false);
  modalAllocation = signal<Allocation | null>(null);
  modalSaving     = signal(false);

  modalForm: FormGroup = this.fb.group({
    received:       [false],
    mealsDelivered: [0, [Validators.required, Validators.min(0), Validators.max(10)]],
    notes:          [''],
  });

  // ── Computed ──────────────────────────────────────────────────
  isInitialized = computed(() => this.distributionDay() !== null);

  filteredAllocations = computed(() => {
    const status = this.selectedStatus();
    const all    = this.allocations();
    if (!status) return all;
    return all.filter((a) => a.status === status);
  });

  localSummary = computed(() => {
    const all       = this.allocations();
    const delivered = all.filter((a) => a.status === 'DELIVERED').length;
    const absent    = all.filter((a) => a.status === 'ABSENT').length;
    const pending   = all.filter((a) => a.status === 'PENDING').length;
    return { total: all.length, delivered, absentCount: absent, pending };
  });

  ngOnInit(): void {
    this.loadLocations();
    this.setupSearchDebounce();
    this.loadDistribution();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Date ──────────────────────────────────────────────────────
  todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onDateChange(date: string): void {
    this.selectedDate.set(date);
    this.distributionDay.set(null);
    this.allocations.set([]);
    this.summary.set(null);
    this.searchTerm.set('');
    this.selectedStatus.set('');
    this.loadDistribution();
  }

  // ── Normalize allocation (status might not come from server) ──
  private normalizeAllocation(a: Allocation): Allocation {
    if (a.status) return a;
    let status: AllocationStatus = 'PENDING';
    if (a.received) {
      const planned = a.plannedMeals ?? a.beneficiary?.maxMealsPerDay ?? 1;
      status = a.mealsDelivered >= planned ? 'DELIVERED' : 'PARTIAL';
    }
    return { ...a, status };
  }

  // ── Load ──────────────────────────────────────────────────────
  loadDistribution(): void {
    this.pageLoading.set(true);
    const params: { search?: string; locationId?: string } = {};
    const search     = this.searchTerm().trim();
    const locationId = this.selectedLocationId();
    if (search)     params.search     = search;
    if (locationId) params.locationId = locationId;

    this.distributionService.getDistribution(this.selectedDate(), params).subscribe({
      next: (res) => {
        this.distributionDay.set(res.data.distributionDay);
        const normalized = (res.data.allocations ?? []).map((a) => this.normalizeAllocation(a));
        this.allocations.set(normalized);
        this.pageLoading.set(false);
        if (res.data.distributionDay) this.loadSummary();
      },
      error: () => {
        this.toastService.error('فشل تحميل بيانات التوزيع.');
        this.pageLoading.set(false);
      },
    });
  }

  loadSummary(): void {
    this.summaryLoading.set(true);
    this.distributionService.getSummary(this.selectedDate()).subscribe({
      next: (res) => { this.summary.set(res.data); this.summaryLoading.set(false); },
      error: () => this.summaryLoading.set(false),
    });
  }

  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (res) => this.locations.set(res.data ?? []),
      error: () => {},
    });
  }

  // ── Search ────────────────────────────────────────────────────
  setupSearchDebounce(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((term) => { this.searchTerm.set(term); this.loadDistribution(); });
  }

  onSearchInput(value: string): void { this.searchSubject.next(value); }
  clearSearch(): void { this.searchTerm.set(''); this.loadDistribution(); }

  // ── Filters ───────────────────────────────────────────────────
  onLocationFilter(locationId: string): void {
    this.selectedLocationId.set(locationId);
    this.loadDistribution();
  }

  onStatusFilter(status: AllocationStatus | ''): void {
    this.selectedStatus.set(status); // client-side only
  }

  // ── Initialize ────────────────────────────────────────────────
  onInitialize(): void {
    this.initializing.set(true);
    this.distributionService.initDistribution(this.selectedDate()).subscribe({
      next: (res) => {
        this.distributionDay.set(res.data.distributionDay);
        const normalized = (res.data.allocations ?? []).map((a) => this.normalizeAllocation(a));
        this.allocations.set(normalized);
        this.initializing.set(false);
        this.toastService.success('تم تهيئة التوزيع بنجاح');
        this.loadSummary();
      },
      error: () => {
        this.toastService.error('فشل تهيئة التوزيع. حاول مرة أخرى.');
        this.initializing.set(false);
      },
    });
  }

  // ── Quick actions ─────────────────────────────────────────────
  onMarkDelivered(allocation: Allocation, event: Event): void {
    event.stopPropagation();
    if (this.updatingId() === allocation.id) return;
    const planned = allocation.plannedMeals ?? allocation.beneficiary?.maxMealsPerDay ?? 1;
    this.optimisticUpdate(allocation, 'DELIVERED', planned);
    this.distributionService.updateAllocation(allocation.id, { received: true, mealsDelivered: planned, notes: allocation.notes ?? '' }).subscribe({
      next: (res) => { this.applyUpdate(res.data, 'DELIVERED', planned); this.updatingId.set(null); this.loadSummary(); },
      error: () => { this.revertUpdate(allocation); this.updatingId.set(null); this.toastService.error('فشل التحديث.'); },
    });
  }

  onMarkAbsent(allocation: Allocation, event: Event): void {
    event.stopPropagation();
    if (this.updatingId() === allocation.id) return;
    this.optimisticUpdate(allocation, 'ABSENT', 0);
    this.distributionService.updateAllocation(allocation.id, { received: false, mealsDelivered: 0, notes: allocation.notes ?? '' }).subscribe({
      next: (res) => { this.applyUpdate(res.data, 'ABSENT', 0); this.updatingId.set(null); this.loadSummary(); },
      error: () => { this.revertUpdate(allocation); this.updatingId.set(null); this.toastService.error('فشل التحديث.'); },
    });
  }

  private optimisticUpdate(allocation: Allocation, status: AllocationStatus, mealsDelivered: number): void {
    this.updatingId.set(allocation.id);
    this.allocations.update((list) =>
      list.map((a) => a.id === allocation.id ? { ...a, status, received: status !== 'ABSENT', mealsDelivered } : a)
    );
  }

  private applyUpdate(updated: Allocation, intendedStatus: AllocationStatus, mealsDelivered: number): void {
    this.allocations.update((list) =>
      list.map((a) => a.id === updated.id ? { ...updated, status: updated.status ?? intendedStatus, mealsDelivered: updated.mealsDelivered ?? mealsDelivered } : a)
    );
  }

  private revertUpdate(original: Allocation): void {
    this.allocations.update((list) => list.map((a) => a.id === original.id ? original : a));
  }

  // ── Modal ─────────────────────────────────────────────────────
  onOpenModal(allocation: Allocation): void {
    this.modalAllocation.set(allocation);
    this.modalForm.patchValue({ received: allocation.received, mealsDelivered: allocation.mealsDelivered, notes: allocation.notes ?? '' });
    this.modalOpen.set(true);
  }

  onCloseModal(): void {
    if (this.modalSaving()) return;
    this.modalOpen.set(false);
    this.modalAllocation.set(null);
    this.modalForm.reset({ received: false, mealsDelivered: 0, notes: '' });
  }

  onSaveModal(): void {
    const allocation = this.modalAllocation();
    if (!allocation || this.modalForm.invalid) return;
    this.modalSaving.set(true);
    const { received, mealsDelivered, notes } = this.modalForm.value;
    const rcvd  = !!received;
    const meals = Number(mealsDelivered);
    const planned = allocation.plannedMeals ?? allocation.beneficiary?.maxMealsPerDay ?? 1;
    const intendedStatus: AllocationStatus = rcvd ? (meals >= planned ? 'DELIVERED' : 'PARTIAL') : 'ABSENT';

    this.distributionService.updateAllocation(allocation.id, { received: rcvd, mealsDelivered: meals, notes: notes ?? '' }).subscribe({
      next: (res) => {
        this.applyUpdate(res.data, intendedStatus, meals);
        this.modalSaving.set(false);
        this.modalOpen.set(false);
        this.modalAllocation.set(null);
        this.toastService.success('تم تحديث الحالة بنجاح');
        this.loadSummary();
      },
      error: () => { this.toastService.error('فشل الحفظ.'); this.modalSaving.set(false); },
    });
  }

  onReceivedChange(received: boolean): void {
    if (received && this.modalAllocation()) {
      this.modalForm.patchValue({ mealsDelivered: this.modalAllocation()!.plannedMeals });
    } else {
      this.modalForm.patchValue({ mealsDelivered: 0 });
    }
  }

  // ── Extra meals ───────────────────────────────────────────────
  onOpenExtraMeals():  void { this.extraMealsOpen.set(true); }
  onCloseExtraMeals(): void { this.extraMealsOpen.set(false); }
  onExtraMealsSaved(): void { this.loadSummary(); this.loadDistribution(); }

  // ── Helpers — needLevel محذوف ─────────────────────────────────
  /** عرض الاسم + اسم الشهرة إذا وُجد */
  getDisplayName(allocation: Allocation): string {
    const { fullName, nickName } = allocation.beneficiary as any;
    if (nickName) return `${fullName} (${nickName})`;
    return fullName;
  }

  getStatusClass(status: AllocationStatus): string {
    return { DELIVERED: 'card--delivered', ABSENT: 'card--absent', PENDING: 'card--pending', PARTIAL: 'card--partial' }[status] ?? '';
  }

  getStatusLabel(status: AllocationStatus): string {
    return { DELIVERED: '✓ تم', ABSENT: '✗ غائب', PENDING: 'معلّق', PARTIAL: 'استلم عدد أقل' }[status] ?? '';
  }

  trackById(_: number, item: Allocation): string { return item.id; }
}
