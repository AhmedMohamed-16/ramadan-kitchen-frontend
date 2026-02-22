// src/app/features/distribution/extra-meals/extra-meals.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { LocationService } from '../../../core/services/index';
import { Beneficiary, MealType } from '../../../core/models/beneficiary.model';  // NeedLevel محذوف
import { Location } from '../../../core/models/location.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { ApiResponse } from '@core/models';

type ActiveTab = 0 | 1; // 0 = existing beneficiary, 1 = new family

@Component({
  selector: 'app-extra-meals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinner],
  templateUrl: './extra-meals.html',
  styleUrls: ['./extra-meals.scss'],
})
export class ExtraMeals implements OnInit, OnDestroy {
  private api             = inject(ApiService);
  private toastService    = inject(ToastService);
  private locationService = inject(LocationService);
  private fb              = inject(FormBuilder);
  private destroy$        = new Subject<void>();

  @Input({ required: true }) date!: string;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  // ── Tab ───────────────────────────────────────────────────────
  activeTab = signal<ActiveTab>(0);

  // ── Shared ────────────────────────────────────────────────────
  locations = signal<Location[]>([]);
  saving    = signal(false);

  // ── TAB 0 — Existing beneficiary ──────────────────────────────
  searchTerm          = signal('');
  searchResults       = signal<Beneficiary[]>([]);
  searching           = signal(false);
  selectedBeneficiary = signal<Beneficiary | null>(null);

  private searchSubject = new Subject<string>();

  existingForm: FormGroup = this.fb.group({
    mealsGiven: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
    notes:      [''],
  });

  // ── TAB 1 — New family ────────────────────────────────────────
  // mealType options بدل needLevel
  readonly mealTypeOptions: { value: MealType; label: string; desc: string }[] = [
    { value: 'KITCHEN', label: 'مطبخ',  desc: 'يستلم من المطبخ' },
    { value: 'HOME',    label: 'بيت',   desc: 'يُسجَّل يدوياً' },
  ];

  newFamilyForm: FormGroup = this.fb.group({
    fullName:         ['', [Validators.required, Validators.maxLength(100)]],
    nickName:         [''],                                                        // جديد
    phone:            ['', [Validators.maxLength(20), phoneValidator]],
    locationId:       ['', Validators.required],
    numberOfChildren: [0,  [Validators.required, Validators.min(0)]],
    mealType:         ['KITCHEN' as MealType, Validators.required],               // بدل needLevel
    maxMealsPerDay:   [1,  [Validators.required, Validators.min(1), Validators.max(10)]],
    mealsGiven:       [1,  [Validators.required, Validators.min(1), Validators.max(50)]],
    notes:            [''],
  });

  // ── Computed ──────────────────────────────────────────────────
  canSaveExisting = computed(
    () => !!this.selectedBeneficiary() && this.existingForm.valid
  );

  newFamilyStatus = toSignal(
    this.newFamilyForm.statusChanges,
    { initialValue: this.newFamilyForm.status }
  );

  canSaveNewFamily = computed(() => this.newFamilyStatus() === 'VALID');

  ngOnInit(): void {
    this.loadLocations();
    this.setupSearchDebounce();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Tabs ──────────────────────────────────────────────────────
  setTab(tab: ActiveTab): void {
    this.activeTab.set(tab);
    if (tab === 0) {
      this.selectedBeneficiary.set(null);
      this.searchTerm.set('');
      this.searchResults.set([]);
    }
  }

  // ── Locations ─────────────────────────────────────────────────
  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (res) => this.locations.set(res.data ?? []),
      error: () => {},
    });
  }

  // ── Beneficiary search ────────────────────────────────────────
  setupSearchDebounce(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((term) => {
        if (!term.trim()) {
          this.searchResults.set([]);
          this.searching.set(false);
          return;
        }
        this.runSearch(term);
      });
  }

  onSearchInput(value: string): void {
    this.searchTerm.set(value);
    this.selectedBeneficiary.set(null);
    this.searchSubject.next(value);
    if (value.trim()) this.searching.set(true);
  }

  runSearch(term: string): void {
    this.searching.set(true);
    this.api
      .get<ApiResponse<Beneficiary[]>>('/beneficiaries', { search: term, limit: 8, isActive: true })
      .subscribe({
        next: (res) => {
          this.searchResults.set(res.data ?? []);
          this.searching.set(false);
        },
        error: () => {
          this.searching.set(false);
          this.toastService.error('فشل البحث. حاول مرة أخرى.');
        },
      });
  }

  selectBeneficiary(b: Beneficiary): void {
    this.selectedBeneficiary.set(b);
    this.searchResults.set([]);
    this.searchTerm.set(b.nickName ? `${b.fullName} (${b.nickName})` : b.fullName);
  }

  clearSelection(): void {
    this.selectedBeneficiary.set(null);
    this.searchTerm.set('');
    this.searchResults.set([]);
  }

  // ── Save: existing ────────────────────────────────────────────
  saveExisting(): void {
    if (!this.canSaveExisting() || this.saving()) return;

    this.saving.set(true);
    const { mealsGiven, notes } = this.existingForm.value;

    this.api
      .post(`/distribution/${this.date}/extra`, {
        beneficiaryId: this.selectedBeneficiary()!.id,
        mealsGiven: Number(mealsGiven),
        notes: notes ?? '',
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.toastService.success('تم تسجيل الوجبات الإضافية بنجاح');
          this.saved.emit();
          this.close.emit();
        },
        error: () => {
          this.saving.set(false);
          this.toastService.error('فشل الحفظ. حاول مرة أخرى.');
        },
      });
  }

  // ── Save: new family ──────────────────────────────────────────
  saveNewFamily(): void {
    if (this.newFamilyForm.invalid) {
      this.newFamilyForm.markAllAsTouched();
      return;
    }
    if (this.saving()) return;

    this.saving.set(true);
    const v = this.newFamilyForm.value;

    const body = {
      beneficiary: {
        fullName:         v.fullName,
        nickName:         v.nickName || undefined,           // جديد
        phone:            v.phone    || undefined,
        numberOfChildren: Number(v.numberOfChildren),
        mealType:         v.mealType,                        // بدل needLevel
        maxMealsPerDay:   Number(v.maxMealsPerDay),
        locationId:       v.locationId,
      },
      mealsGiven: Number(v.mealsGiven),
      notes: v.notes ?? '',
    };

    this.api
      .post(`/distribution/${this.date}/extra/new-beneficiary`, body)
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.toastService.success('تم تسجيل العائلة الجديدة والوجبات بنجاح');
          this.saved.emit();
          this.close.emit();
        },
        error: () => {
          this.saving.set(false);
          this.toastService.error('فشل الحفظ. حاول مرة أخرى.');
        },
      });
  }

  onClose(): void {
    if (this.saving()) return;
    this.close.emit();
  }

  // ── Form helpers ──────────────────────────────────────────────
  isInvalid(form: FormGroup, controlName: string): boolean {
    const ctrl = form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(form: FormGroup, controlName: string): string {
    const ctrl = form.get(controlName);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required'])   return 'هذا الحقل مطلوب';
    if (ctrl.errors['maxlength'])  return `الحد الأقصى ${ctrl.errors['maxlength'].requiredLength} حرف`;
    if (ctrl.errors['min'])        return `يجب أن تكون القيمة ${ctrl.errors['min'].min} على الأقل`;
    if (ctrl.errors['max'])        return `يجب ألا تتجاوز القيمة ${ctrl.errors['max'].max}`;
    if (ctrl.errors['phoneFormat'])return 'صيغة رقم الهاتف غير صحيحة';
    return 'قيمة غير صحيحة';
  }

  /** عرض الاسم + اسم الشهرة في نتائج البحث */
  getDisplayName(b: Beneficiary): string {
    return b.nickName ? `${b.fullName} (${b.nickName})` : b.fullName;
  }

  getMealTypeLabel(mealType: MealType): string {
    return mealType === 'KITCHEN' ? '🍽️ مطبخ' : '🏠 بيت';
  }

  trackById(_: number, item: Beneficiary): string {
    return item.id;
  }
}

// ── Phone validator ────────────────────────────────────────────────
function phoneValidator(control: AbstractControl) {
  if (!control.value) return null;
  const phoneRegex = /^\+?[0-9]{7,15}$/;
  return phoneRegex.test(control.value) ? null : { phoneFormat: true };
}
