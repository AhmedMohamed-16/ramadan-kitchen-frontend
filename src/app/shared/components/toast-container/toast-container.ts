import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/index';

@Component({
  selector: 'app-toast-container',
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div
        *ngFor="let toast of toastService.toasts()"
        class="toast"
        [class.success]="toast.type === 'success'"
        [class.error]="toast.type === 'error'"
        [class.info]="toast.type === 'info'"
      >
        <span class="material-icons">
          {{ toast.type === 'success' ? 'check_circle' : toast.type === 'error' ? 'error' : 'info' }}
        </span>
        <span class="message">{{ toast.message }}</span>
        <button class="close-button" (click)="toastService.remove(toast.id)">
          <span class="material-icons">close</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 400px;

      @media (max-width: 768px) {
        left: 1rem;
        right: 1rem;
        max-width: none;
      }
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideIn 0.3s ease-out;

      .material-icons {
        font-size: 20px;
      }

      .message {
        flex: 1;
        font-size: 14px;
      }

      .close-button {
        background: none;
        border: none;
        padding: 0.25rem;
        cursor: pointer;
        color: #6b7280;
        display: flex;
        align-items: center;

        .material-icons {
          font-size: 18px;
        }

        &:hover {
          color: #374151;
        }
      }

      &.success {
        border-left: 4px solid #10b981;

        .material-icons:first-child {
          color: #10b981;
        }
      }

      &.error {
        border-left: 4px solid #ef4444;

        .material-icons:first-child {
          color: #ef4444;
        }
      }

      &.info {
        border-left: 4px solid #2563eb;

        .material-icons:first-child {
          color: #2563eb;
        }
      }
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `]
})
export class ToastContainer {
  constructor(public toastService: ToastService) {}
}
