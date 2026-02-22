import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  imports: [CommonModule],
  template: `
    <div class="empty-state">
      <span class="material-icons">{{ icon }}</span>
      <h3>{{ title }}</h3>
      <p>{{ message }}</p>
      <button
        *ngIf="actionText"
        class="action-button"
        (click)="action.emit()"
      >
        {{ actionText }}
      </button>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      text-align: center;
      color: #6b7280;

      .material-icons {
        font-size: 64px;
        color: #d1d5db;
        margin-bottom: 1rem;
      }

      h3 {
        font-size: 20px;
        color: #374151;
        margin: 0 0 0.5rem 0;
      }

      p {
        font-size: 14px;
        margin: 0 0 1.5rem 0;
        max-width: 400px;
      }

      .action-button {
        padding: 0.75rem 1.5rem;
        background-color: #2563eb;
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s;

        &:hover {
          background-color: #1d4ed8;
        }
      }
    }
  `]
})
export class EmptyState {
  @Input() icon = 'inbox';
  @Input() title = 'No data found';
  @Input() message = 'There is no data to display at the moment.';
  @Input() actionText = '';
  @Output() action = new EventEmitter<void>();
}
