import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DonationService } from '../../../core/services/index';
import { Donation } from '../../../core/models';
import {
  Table,
  TableColumn,
  Pagination,
  ConfirmDialog
} from '../../../shared/index';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-donation-list',
  standalone: true,
  imports: [
    CommonModule,
    Table,
    Pagination,
    ConfirmDialog
  ],
  templateUrl: './donation-list.html',
  styleUrls: ['./donation-list.scss']
})
export class DonationList implements OnInit {
  donations = signal<Donation[]>([]);
  loading = signal(false);
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  startDate = signal<string | null>(null);
  endDate = signal<string | null>(null);
  showDeleteDialog = signal(false);
  donationToDelete = signal<Donation | null>(null);


  columns: TableColumn[] = [
    { key: 'donor.fullName', label: 'المتبرع', type: 'text' },
    { key: 'amount', label: 'المبلغ', type: 'number' },
    { key: 'date', label: 'التاريخ', type: 'date' },
    { key: 'paymentMethod', label: 'طريقة الدفع', type: 'text' },
   { key: 'actions', label: 'إجراءات', type: 'actions' }
  ];

  canCreate = signal(false);
  canDelete = signal(false);

  constructor(
    private donationService: DonationService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkPermissions();
    this.setDefaultDateRange();
    this.loadDonations();
  }

  checkPermissions(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.canCreate.set(user.role === 'ADMIN' || user.role === 'ACCOUNTANT');
      this.canDelete.set(user.role === 'ADMIN');
    }
  }

  setDefaultDateRange(): void {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    this.startDate.set(this.formatDate(firstDay));
    this.endDate.set(this.formatDate(today));
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  loadDonations(): void {
    this.loading.set(true);
    const params = {
      page: this.currentPage(),
      limit: 20,
      startDate: this.startDate() || undefined,
      endDate: this.endDate() || undefined
    };

    this.donationService.getAll(params).subscribe({
      next: (response) => {
        this.donations.set(response.data);
        if (response.meta) {
          this.totalPages.set(response.meta.totalPages);
          this.totalItems.set(response.meta.total);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading donations:', error);
        this.loading.set(false);
      }
    });
  }

  onDateRangeChange(start: string, end: string): void {
    this.startDate.set(start);
    this.endDate.set(end);
    this.currentPage.set(1);
    this.loadDonations();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadDonations();
  }

  onCreate(): void {
    this.router.navigate(['/donations/new']);
  }

  onDeleteClick(donation: Donation): void {
    this.donationToDelete.set(donation);
    this.showDeleteDialog.set(true);
  }

  onDeleteConfirm(confirmed: boolean): void {
    if (confirmed && this.donationToDelete()) {
      const donation = this.donationToDelete()!;
      this.donationService.delete(donation.id).subscribe({
        next: () => {
          this.loadDonations();
          this.showDeleteDialog.set(false);
          this.donationToDelete.set(null);
        },
        error: (error) => {
          console.error('Error deleting donation:', error);
          this.showDeleteDialog.set(false);
        }
      });
    } else {
      this.showDeleteDialog.set(false);
      this.donationToDelete.set(null);
    }
  }

  onActionClick(event: { action: string; row: Donation }): void {
    if (event.action === 'delete' && this.canDelete()) {
      this.onDeleteClick(event.row);
    }
  }
}
