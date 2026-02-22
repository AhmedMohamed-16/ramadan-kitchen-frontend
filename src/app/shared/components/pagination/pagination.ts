import { Component, Input, Output, EventEmitter, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.html',
  styleUrls: ['./pagination.scss']
})
export class Pagination{
  @Input() set currentPage(value: number) {
    this._currentPage.set(value);
  }
  @Input() set totalPages(value: number) {
    this._totalPages.set(value);
  }
  @Input() set totalItems(value: number) {
    this._totalItems.set(value);
  }

  @Output() pageChange = new EventEmitter<number>();

  private _currentPage = signal(1);
  private _totalPages = signal(1);
  private _totalItems = signal(0);

  currentPage$ = computed(() => this._currentPage());
  totalPages$ = computed(() => this._totalPages());
  totalItems$ = computed(() => this._totalItems());

  hasPrevious = computed(() => this._currentPage() > 1);
  hasNext = computed(() => this._currentPage() < this._totalPages());

  goToPage(page: number): void {
    if (page < 1 || page > this._totalPages() || page === this._currentPage()) {
      return;
    }
    this.pageChange.emit(page);
  }

  previousPage(): void {
    if (this.hasPrevious()) {
      this.goToPage(this._currentPage() - 1);
    }
  }

  nextPage(): void {
    if (this.hasNext()) {
      this.goToPage(this._currentPage() + 1);
    }
  }
}
