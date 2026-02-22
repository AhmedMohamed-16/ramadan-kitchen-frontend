// src/app/shared/components/export-button/export-button.component.ts

import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExportService } from '../../../core/services/export.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-export-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      type="button"
      class="export-btn"
      (click)="onExport()"
      [disabled]="loading()"
      [class.loading]="loading()"
      [title]="tooltip"
    >
      <span class="icon" *ngIf="showIcon">
        {{ loading() ? '⏳' : '📥' }}
      </span>
      <span class="label" *ngIf="showLabel">
        {{ loading() ? 'جاري التصدير...' : label }}
      </span>
    </button>
  `,
  styles: [`
    
    @use '../../../../mixins' as *;

    @keyframes pulse {
      0%, 100% { opacity: 1;   }
      50%       { opacity: 0.7; }
    }

    .export-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: 0 $spacing-md;
      min-height: $touch-target-min;   // 44px — mobile touch target
      min-width: fit-content;
      background: var(--color-success);
      color: white;
      border: none;
      border-radius: var(--radius-sm);
      font-family: inherit;
      font-size: 1rem;                  // prevents iOS auto-zoom
      font-weight: 600;
      cursor: pointer;
      transition: background $transition-fast, opacity $transition-fast;
      white-space: nowrap;

      @include sm-up {
        min-height: $button-height;     // 56px at 576px+
        padding: 0 $spacing-lg;
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      &:focus-visible {
        outline: 2px solid var(--color-primary);
        outline-offset: 2px;
      }

      @media (hover: hover) and (pointer: fine) {
        &:not(:disabled):hover  { background: #059669; }
        &:not(:disabled):active { background: #047857; }
      }

      &.loading {
        animation: pulse 1.5s ease-in-out infinite;

        @media (prefers-reduced-motion: reduce) {
          animation-duration: 3s;
        }
      }
    }

    .icon  { font-size: 1.25rem; }
    .label { white-space: nowrap; }
  `],
})
export class ExportButton {
  @Input() apiUrl!: string;
  @Input() filename: string = 'export.xlsx';
  @Input() label: string = 'تصدير Excel';
  @Input() tooltip: string = 'تصدير البيانات إلى ملف Excel';
  @Input() showLabel: boolean = true;
  @Input() showIcon: boolean = true;

  private exportService = inject(ExportService);
  private toastService  = inject(ToastService);

  loading = signal(false);

  onExport(): void {
    if (!this.apiUrl) {
      this.toastService.error('خطأ: لم يتم تحديد رابط التصدير');
      return;
    }

    this.loading.set(true);

    this.exportService.downloadFile(this.apiUrl, this.filename).subscribe({
      next: (blob) => {
        this.exportService.triggerDownload(blob, this.filename);
        this.loading.set(false);
        this.toastService.success('تم تحميل الملف بنجاح');
      },
      error: (error) => {
        console.error('Export error:', error);
        this.loading.set(false);
        this.toastService.error('فشل التصدير. حاول مرة أخرى.');
      },
    });
  }
}
