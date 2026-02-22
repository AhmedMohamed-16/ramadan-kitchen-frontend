// src/app/features/distribution/home-distribution/home-distribution.ts

import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, forkJoin, takeUntil } from 'rxjs';

import { DistributionService } from '../../../core/services/distribution.service';
import { BeneficiaryService } from '../../../core/services/beneficiary.service';
import { LocationService } from '../../../core/services/index';
import { ToastService } from '../../../core/services/toast.service';
import { Beneficiary } from '../../../core/models/beneficiary.model';
import { HomeDelivery } from '../../../core/models/distribution.model';
import { Location } from '../../../core/models/location.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';

export interface HomeBeneficiaryRow {
  beneficiary: Beneficiary;
  delivery: HomeDelivery | null;
}

@Component({
  selector: 'app-home-distribution',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinner],
  templateUrl: './home-distribution.html',
  styleUrls: ['./home-distribution.scss'],
})
export class HomeDistribution implements OnInit, OnDestroy {
  private distributionService = inject(DistributionService);
  private beneficiaryService  = inject(BeneficiaryService);
  private locationService     = inject(LocationService);
  private toastService        = inject(ToastService);
  private route               = inject(ActivatedRoute);
  private fb                  = inject(FormBuilder);
  private destroy$            = new Subject<void>();

  selectedDate = signal<string>(this.todayDate());

  allRows     = signal<HomeBeneficiaryRow[]>([]);
  locations   = signal<Location[]>([]);
  pageLoading = signal(false);

  searchTerm         = signal('');
  selectedLocationId = signal('');
  selectedStatus     = signal<'ALL' | 'DONE' | 'PENDING'>('ALL');

  summary = computed(() => {
    const rows  = this.allRows();
    const done  = rows.filter(r => r.delivery !== null).length;
    const meals = rows.reduce((sum, r) => sum + (r.delivery?.mealsDelivered ?? 0), 0);
    return { total: rows.length, done, pending: rows.length - done, meals };
  });

  filteredRows = computed(() => {
    const term  = this.searchTerm().trim().toLowerCase();
    const locId = this.selectedLocationId();
    const status = this.selectedStatus();
    let rows = this.allRows();

    if (term) {
      rows = rows.filter(r => {
        const b = r.beneficiary;
        return (
          b.fullName.toLowerCase().includes(term) ||
          (b.nickName?.toLowerCase().includes(term) ?? false) ||
          b.phone.includes(term)
        );
      });
    }
    if (locId)           rows = rows.filter(r => r.beneficiary.location?.id === locId);
    if (status === 'DONE')    rows = rows.filter(r => r.delivery !== null);
    if (status === 'PENDING') rows = rows.filter(r => r.delivery === null);

    return rows;
  });

  modalOpen   = signal(false);
  modalRow    = signal<HomeBeneficiaryRow | null>(null);
  modalSaving = signal(false);
  updatingId  = signal<string | null>(null);

  modalForm: FormGroup = this.fb.group({
    mealsDelivered: [1, [Validators.required, Validators.min(1)]],
    notes: [''],
  });

  ngOnInit(): void {
    const dateParam = this.route.snapshot.paramMap.get('date');
    if (dateParam) this.selectedDate.set(dateParam);
    this.loadLocations();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  todayDate(): string { return new Date().toISOString().split('T')[0]; }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('ar-EG', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  onDateChange(date: string): void { this.selectedDate.set(date); this.loadData(); }

  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (res) => this.locations.set(res.data ?? []),
      error: () => {},
    });
  }

  loadData(): void {
    this.pageLoading.set(true);
    forkJoin({
      beneficiaries: this.beneficiaryService.getAll({ mealType: 'HOME', isActive: true, limit: 500 }),
      deliveries:    this.distributionService.getHomeDeliveries(this.selectedDate()),
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: ({ beneficiaries, deliveries }) => {
        const bList = beneficiaries.data ?? [];
        const dList = (deliveries.data as any)?.deliveries ?? [];

        const rows: HomeBeneficiaryRow[] = bList.map((b: Beneficiary) => ({
          beneficiary: b,
          delivery: dList.find((d: HomeDelivery) => d.beneficiaryId === b.id) ?? null,
        }));

        rows.sort((a, b) => {
          if (!a.delivery && b.delivery) return -1;
          if (a.delivery && !b.delivery)  return 1;
          return a.beneficiary.fullName.localeCompare(b.beneficiary.fullName, 'ar');
        });

        this.allRows.set(rows);
        this.pageLoading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل البيانات.');
        this.pageLoading.set(false);
      },
    });
  }

  onSearchInput(value: string): void { this.searchTerm.set(value); }
  clearSearch(): void { this.searchTerm.set(''); }
  onLocationFilter(locId: string): void { this.selectedLocationId.set(locId); }
  onStatusFilter(s: 'ALL' | 'DONE' | 'PENDING'): void { this.selectedStatus.set(s); }

  onQuickDeliver(row: HomeBeneficiaryRow, event: Event): void {
    event.stopPropagation();
    const b = row.beneficiary;
    if (this.updatingId() === b.id) return;
    this.updatingId.set(b.id);

    this.distributionService.recordHomeDelivery(this.selectedDate(), {
      beneficiaryId: b.id,
      mealsDelivered: b.maxMealsPerDay,
    }).subscribe({
      next: (res) => {
        const alloc = (res.data as any)?.allocation;
        const newDelivery: HomeDelivery = {
          id: alloc?.id ?? crypto.randomUUID(),
          beneficiaryId: b.id,
          received: true,
          mealsDelivered: b.maxMealsPerDay,
          beneficiary: {
            id: b.id, fullName: b.fullName, nickName: b.nickName,
            phone: b.phone, maxMealsPerDay: b.maxMealsPerDay,
            mealType: 'HOME', location: b.location,
          },
        } as any;
        this.allRows.update(rows =>
          rows.map(r => r.beneficiary.id === b.id ? { ...r, delivery: newDelivery } : r)
        );
        this.updatingId.set(null);
        this.toastService.success(`✓ ${this.getDisplayName(b)}`);
      },
      error: (err) => {
        this.updatingId.set(null);
        if (err?.status === 409) { this.toastService.error('سجّل اليوم بالفعل'); this.loadData(); }
        else this.toastService.error('فشل التسجيل.');
      },
    });
  }

  onOpenModal(row: HomeBeneficiaryRow): void {
    if (row.delivery) return;
    this.modalRow.set(row);
    const max = row.beneficiary.maxMealsPerDay;
    this.modalForm.get('mealsDelivered')?.setValidators([Validators.required, Validators.min(1), Validators.max(max)]);
    this.modalForm.patchValue({ mealsDelivered: max, notes: '' });
    this.modalForm.get('mealsDelivered')?.updateValueAndValidity();
    this.modalOpen.set(true);
  }

  onCloseModal(): void {
    if (this.modalSaving()) return;
    this.modalOpen.set(false);
    this.modalRow.set(null);
    this.modalForm.reset({ mealsDelivered: 1, notes: '' });
  }

  onSaveModal(): void {
    const row = this.modalRow();
    if (!row || this.modalForm.invalid || this.modalSaving()) return;
    this.modalSaving.set(true);
    const b = row.beneficiary;
    const { mealsDelivered, notes } = this.modalForm.value;

    this.distributionService.recordHomeDelivery(this.selectedDate(), {
      beneficiaryId: b.id,
      mealsDelivered: Number(mealsDelivered),
      notes: notes || undefined,
    }).subscribe({
      next: (res) => {
        const alloc = (res.data as any)?.allocation;
        const newDelivery: HomeDelivery = {
          id: alloc?.id ?? crypto.randomUUID(),
          beneficiaryId: b.id, received: true,
          mealsDelivered: Number(mealsDelivered),
          notes: notes || undefined,
          beneficiary: {
            id: b.id, fullName: b.fullName, nickName: b.nickName,
            phone: b.phone, maxMealsPerDay: b.maxMealsPerDay,
            mealType: 'HOME', location: b.location,
          },
        } as any;
        this.allRows.update(rows =>
          rows.map(r => r.beneficiary.id === b.id ? { ...r, delivery: newDelivery } : r)
        );
        this.modalSaving.set(false);
        this.onCloseModal();
        this.toastService.success('تم تسجيل الاستلام بنجاح');
      },
      error: (err) => {
        this.modalSaving.set(false);
        if (err?.status === 409) this.toastService.error('سجّل استلامه اليوم بالفعل');
        else this.toastService.error('فشل الحفظ.');
      },
    });
  }

  getDisplayName(b: { fullName: string; nickName?: string | null }): string {
    return b.nickName ? `${b.fullName} (${b.nickName})` : b.fullName;
  }

  trackByRow(_: number, row: HomeBeneficiaryRow): string {
    return row.beneficiary.id;
  }
}
