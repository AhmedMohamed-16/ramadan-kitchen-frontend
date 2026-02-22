// src/app/features/expenses/expense-form/expense-form.component.ts

import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';

import { ExpenseService } from '../../../core/services/index';
import { ToastService } from '../../../core/services/toast.service';
import { ExpenseCategory } from '../../../core/models/expense.model';
import { LoadingSpinner  } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinner ],
  templateUrl: './expense-form.html',
  styleUrls: ['./expense-form.scss'],
})
export class ExpenseForm  implements OnInit {
  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // ── State signals ──────────────────────────────────────────────
  loading = signal(false);        // submit loading
  pageLoading = signal(false);    // loading existing expense
  isEditMode = signal(false);
  expenseId = signal<string | null>(null);

  // ── Page title ─────────────────────────────────────────────────
  pageTitle = computed(() =>
    this.isEditMode() ? 'تعديل مصروف' : 'إضافة مصروف'
  );
  submitLabel = computed(() =>
    this.isEditMode() ? 'حفظ التعديلات' : 'إضافة المصروف'
  );

  // ── Category options ───────────────────────────────────────────
  readonly categoryOptions: { value: ExpenseCategory; label: string }[] = [
    { value: 'FOOD', label: 'طعام' },
    { value: 'TRANSPORT', label: 'نقل' },
    { value: 'UTILITIES', label: 'خدمات' },
    { value: 'SUPPLIES', label: 'مستلزمات' },
    { value: 'MAINTENANCE', label: 'صيانة' },
    { value: 'OTHER', label: 'أخرى' },
  ];

  // ── Reactive form ──────────────────────────────────────────────
  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    amount: [
      '',
      [Validators.required, Validators.min(0.01), Validators.max(1000000)],
    ],
    category: ['FOOD' as ExpenseCategory, Validators.required],
    date: [this.todayDate(), Validators.required],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.expenseId.set(id);
      this.loadExpense(id);
    }
  }

  // ── Load expense for edit mode ─────────────────────────────────
  loadExpense(id: string): void {
    this.pageLoading.set(true);
    this.expenseService.getById(id).subscribe({
      next: (res) => {
        const exp = res.data;
        this.form.patchValue({
          name: exp.name,
          description: exp.description ?? '',
          amount: exp.amount,
          category: exp.category,
          date: exp.date,
        });
        this.pageLoading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل بيانات المصروف.');
        this.pageLoading.set(false);
        this.router.navigate(['/expenses']);
      },
    });
  }

  // ── Submit ─────────────────────────────────────────────────────
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const payload = {
      ...this.form.value,
      amount: Number(this.form.value.amount),
    };

    const request$ = this.isEditMode()
      ? this.expenseService.update(this.expenseId()!, payload)
      : this.expenseService.create(payload);

    request$.subscribe({
      next: () => {
        const msg = this.isEditMode()
          ? 'تم تعديل المصروف بنجاح'
          : 'تم إضافة المصروف بنجاح';
        this.toastService.success(msg);
        this.loading.set(false);
        this.router.navigate(['/expenses']);
      },
      error: () => {
        this.toastService.error('فشل حفظ البيانات. حاول مرة أخرى.');
        this.loading.set(false);
      },
    });
  }

  // ── Cancel ─────────────────────────────────────────────────────
  onCancel(): void {
    this.router.navigate(['/expenses']);
  }

  // ── Form helpers ───────────────────────────────────────────────
  get f(): Record<string, AbstractControl> {
    return this.form.controls;
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(controlName: string): string {
    const ctrl = this.form.get(controlName);
    if (!ctrl || !ctrl.errors) return '';

    if (ctrl.errors['required']) return 'هذا الحقل مطلوب';
    if (ctrl.errors['maxlength'])
      return `الحد الأقصى ${ctrl.errors['maxlength'].requiredLength} حرف`;
    if (ctrl.errors['min'])
      return `يجب أن تكون القيمة ${ctrl.errors['min'].min} على الأقل`;
    if (ctrl.errors['max'])
      return `يجب أن لا تتجاوز القيمة ${ctrl.errors['max'].max}`;

    return 'قيمة غير صحيحة';
  }

  // ── Date helper ────────────────────────────────────────────────
  todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
