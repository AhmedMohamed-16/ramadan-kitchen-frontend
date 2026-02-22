// src/app/features/beneficiaries/beneficiary-schedule/beneficiary-schedule.component.ts

import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

import { BeneficiaryService }  from '../../../core/services/beneficiary.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingSpinner  } from '../../../shared/components/loading-spinner/loading-spinner';

interface DayOption {
  value: number;   // 0=Sunday … 6=Saturday
  label: string;   // Arabic day name
  shortLabel: string;
}

@Component({
  selector: 'app-beneficiary-schedule',
  imports: [CommonModule, LoadingSpinner],
  templateUrl: './beneficiary-schedule.html',
  styleUrls: ['./beneficiary-schedule.scss'],
})
export class BeneficiarySchedule implements OnInit {
  private beneficiaryService = inject(BeneficiaryService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // ── State signals ──────────────────────────────────────────────
  pageLoading = signal(false);
  saving = signal(false);
  beneficiaryId = signal<string>('');
  beneficiaryName = signal<string>('');

  /** Selected days as a Set for O(1) lookup */
  selectedDays = signal<Set<number>>(new Set());

  // ── Day options (Sunday first — matches backend 0-6) ──────────
  readonly days: DayOption[] = [
    { value: 0, label: 'الأحد',    shortLabel: 'أحد' },
    { value: 1, label: 'الاثنين',  shortLabel: 'إثنين' },
    { value: 2, label: 'الثلاثاء', shortLabel: 'ثلاثاء' },
    { value: 3, label: 'الأربعاء', shortLabel: 'أربعاء' },
    { value: 4, label: 'الخميس',   shortLabel: 'خميس' },
    { value: 5, label: 'الجمعة',   shortLabel: 'جمعة' },
    { value: 6, label: 'السبت',    shortLabel: 'سبت' },
  ];

  // ── Computed helpers ───────────────────────────────────────────
  /** Sorted array of selected day numbers for display / API */
  selectedDaysArray = computed(() =>
    Array.from(this.selectedDays()).sort((a, b) => a - b)
  );

  canSave = computed(() => this.selectedDays().size > 0);

  selectedDaysLabel = computed(() => {
    const arr = this.selectedDaysArray();
    if (arr.length === 0) return 'لم يتم اختيار أي يوم';
    if (arr.length === 7) return 'كل الأيام';
    return arr
      .map((d) => this.days[d]?.shortLabel ?? '')
      .join(' - ');
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/beneficiaries']);
      return;
    }

    this.beneficiaryId.set(id);

    // Load beneficiary name for display
    this.beneficiaryService.getById(id).subscribe({
      next: (res) => this.beneficiaryName.set(res.data.fullName),
      error: () => {}, // non-critical, name is cosmetic only
    });

    this.loadSchedule(id);
  }

  // ── Load ───────────────────────────────────────────────────────
  loadSchedule(id: string): void {
    this.pageLoading.set(true);
    this.beneficiaryService.getSchedule(id).subscribe({
      next: (res) => {
        const days = res.data?.days ?? [];
        this.selectedDays.set(new Set(days));
        this.pageLoading.set(false);
      },
      error: () => {
        this.toastService.error('فشل تحميل الجدول. حاول مرة أخرى.');
        this.pageLoading.set(false);
      },
    });
  }

  // ── Toggle day ─────────────────────────────────────────────────
  toggleDay(day: number): void {
    // Mutate a new Set to trigger signal reactivity
    const current = new Set(this.selectedDays());
    if (current.has(day)) {
      current.delete(day);
    } else {
      current.add(day);
    }
    this.selectedDays.set(current);
  }

  isDaySelected(day: number): boolean {
    return this.selectedDays().has(day);
  }

  // ── Select / deselect all ──────────────────────────────────────
  selectAll(): void {
    this.selectedDays.set(new Set([0, 1, 2, 3, 4, 5, 6]));
  }

  clearAll(): void {
    this.selectedDays.set(new Set());
  }

  // ── Save ───────────────────────────────────────────────────────
  onSave(): void {
    if (!this.canSave()) return;

    this.saving.set(true);
    const days = this.selectedDaysArray();

    this.beneficiaryService
      .updateSchedule(this.beneficiaryId(), days)
      .subscribe({
        next: () => {
          this.toastService.success('تم حفظ الجدول بنجاح');
          this.saving.set(false);
          this.router.navigate(['/beneficiaries']);
        },
        error: () => {
          this.toastService.error('فشل حفظ الجدول. حاول مرة أخرى.');
          this.saving.set(false);
        },
      });
  }

  // ── Cancel ─────────────────────────────────────────────────────
  onCancel(): void {
    this.router.navigate(['/beneficiaries']);
  }
}
