import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-message',
  imports: [CommonModule],
  template: `
    <div class="error-message" *ngIf="message">
      <span class="material-icons">error_outline</span>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [`
    .error-message {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1rem;
      background-color: rgba(239, 68, 68, 0.1);
      border: 1px solid #ef4444;
      border-radius: 8px;
      color: #dc2626;
      margin: 1rem 0;

      .material-icons {
        font-size: 20px;
      }
    }
  `]
})
export class ErrorMessage {
  @Input() message: string | null = null;
}
