// src/app/features/beneficiaries/beneficiary-form/beneficiary-form.component.ts

import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';

import { BeneficiaryService } from '@core/services';
import { LocationService } from '../../../core/services/location.service';
import { ToastService } from '../../../core/services/toast.service';
import { Beneficiary, MealType } from '../../../core/models/beneficiary.model';
import { Location } from '../../../core/models/location.model';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-beneficiary-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, LoadingSpinner],
  templateUrl: './beneficiary-form.html',
  styleUrls: ['./beneficiary-form.scss'],
})
export class BeneficiaryForm implements OnInit {
  private fb                 = inject(FormBuilder);
  private beneficiaryService = inject(BeneficiaryService);
  private locationService    = inject(LocationService);
  private toastService       = inject(ToastService);
  private router             = inject(Router);
  private route              = inject(ActivatedRoute);

  // ── State ──────────────────────────────────────────────────────
  loading     = signal(false);
  pageLoading = signal(false);
  isEditMode  = signal(false);
  beneficiaryId = signal<string | null>(null);
  locations   = signal<Location[]>([]);

  /** mealType الحالي — يُستخدم لإخفاء تحذير الجدول */
  currentMealType = signal<MealType>('KITCHEN');

  /** في وضع التعديل: هل تغيّر mealType من KITCHEN إلى HOME؟ */
  private originalMealType = signal<MealType>('KITCHEN');

  // ── Computed ───────────────────────────────────────────────────
  pageTitle   = computed(() => this.isEditMode() ? 'تعديل مستفيد' : 'إضافة مستفيد');
  submitLabel = computed(() => this.isEditMode() ? 'حفظ التعديلات' : 'إضافة المستفيد');

  /** هل اختار المستخدم HOME؟ */
  isHome = computed(() => this.currentMealType() === 'HOME');

  /** تحذير تغيير النوع في وضع التعديل */
  showMealTypeWarning = computed(
    () =>
      this.isEditMode() &&
      this.originalMealType() === 'KITCHEN' &&
      this.currentMealType() === 'HOME'
  );

  // ── mealType options ───────────────────────────────────────────
  readonly mealTypeOptions: { value: MealType; label: string; desc: string }[] = [
    { value: 'KITCHEN', label: 'مطبخ',  desc: 'يستلم الوجبة من المطبخ حسب الجدول' },
    { value: 'HOME',    label: 'بيت',   desc: 'يُسجَّل الاستلام يدوياً' },
  ];

  // ── Reactive form ──────────────────────────────────────────────
  form: FormGroup = this.fb.group({
    fullName:        ['', [Validators.required, Validators.maxLength(100)]],
    nickName:        [''],                                                   // جديد — اختياري
    phone:           ['', [Validators.required, Validators.maxLength(20), phoneValidator]],
    locationId:      ['', Validators.required],
    numberOfChildren:[0,  [Validators.required, Validators.min(0)]],
    mealType:        ['KITCHEN' as MealType, Validators.required],          // بدل needLevel
    maxMealsPerDay:  [1,  [Validators.required, Validators.min(1), Validators.max(10)]],
  });

  ngOnInit(): void {
    this.loadLocations();

    // Track mealType changes live
    this.form.get('mealType')?.valueChanges.subscribe((val: MealType) => {
      this.currentMealType.set(val);
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.beneficiaryId.set(id);
      this.loadBeneficiary(id);
    }
  }

  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (res) => this.locations.set(res.data ?? []),
      error: () => this.toastService.error('فشل تحميل المناطق.'),
    });
  }

  loadBeneficiary(id: string): void {
    this.pageLoading.set(true);
    this.beneficiaryService.getById(id).subscribe({
      next: (res) => {
        const b = res.data;
        this.form.patchValue({
          fullName:         b.fullName,
          nickName:         b.nickName ?? '',
          phone:            b.phone,
          locationId:       b.locationId,
          numberOfChildren: b.numberOfChildren,
          mealType:         b.mealType,
          maxMealsPerDay:   b.maxMealsPerDay,
        });
        this.currentMealType.set(b.mealType);
        this.originalMealType.set(b.mealType);
        this.pageLoading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل بيانات المستفيد.');
        this.pageLoading.set(false);
        this.router.navigate(['/beneficiaries']);
      },
    });
  }

  // ── Submit ─────────────────────────────────────────────────────
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // تحذير تغيير النوع إلى HOME في وضع التعديل
    if (this.showMealTypeWarning()) {
      const confirmed = confirm(
        'تغيير النوع إلى "بيت" سيحذف جدول الأيام المحدد لهذا المستفيد. هل أنت متأكد؟'
      );
      if (!confirmed) return;
    }

    this.loading.set(true);
    const payload = { ...this.form.value };
    // إزالة nickName الفارغ
    if (!payload.nickName) delete payload.nickName;

    const request$ = this.isEditMode()
      ? this.beneficiaryService.update(this.beneficiaryId()!, payload)
      : this.beneficiaryService.create(payload);

    request$.subscribe({
      next: () => {
        this.toastService.success(
          this.isEditMode() ? 'تم تعديل المستفيد بنجاح' : 'تم إضافة المستفيد بنجاح'
        );
        this.loading.set(false);
        this.router.navigate(['/beneficiaries']);
      },
      error: () => {
        this.toastService.error('فشل حفظ البيانات. حاول مرة أخرى.');
        this.loading.set(false);
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/beneficiaries']);
  }

  // ── Form helpers ───────────────────────────────────────────────
  isInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(controlName: string): string {
    const ctrl = this.form.get(controlName);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required'])   return 'هذا الحقل مطلوب';
    if (ctrl.errors['maxlength'])  return `الحد الأقصى ${ctrl.errors['maxlength'].requiredLength} حرف`;
    if (ctrl.errors['min'])        return `يجب أن تكون القيمة ${ctrl.errors['min'].min} على الأقل`;
    if (ctrl.errors['max'])        return `يجب ألا تتجاوز القيمة ${ctrl.errors['max'].max}`;
    if (ctrl.errors['phoneFormat'])return 'صيغة رقم الهاتف غير صحيحة';
    return 'قيمة غير صحيحة';
  }
}

// ── Phone validator ────────────────────────────────────────────────
function phoneValidator(control: AbstractControl) {
  if (!control.value) return null;
  const phoneRegex = /^\+?[0-9]{7,15}$/;
  return phoneRegex.test(control.value) ? null : { phoneFormat: true };
}
