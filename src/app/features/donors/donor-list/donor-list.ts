import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DonorService } from '@core/services';
import { Donor } from '../../../core/models';

import { Table, TableColumn, ConfirmDialog ,  SearchBar , Pagination } from '../../../shared/index';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-donor-list',
  standalone: true,
  imports: [
    CommonModule,
    Table,
    SearchBar,
    Pagination,
    ConfirmDialog
  ],
  templateUrl: './donor-list.html',
  styleUrls: ['./donor-list.scss']
})
export class DonorList implements OnInit {
  donors = signal<Donor[]>([]);
  loading = signal(false);
  searchQuery = signal('');
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  showDeleteDialog = signal(false);
  donorToDelete = signal<Donor | null>(null);

   columns: TableColumn[] = [
   { key: 'fullName', label: 'الاسم', type: 'text' },
   { key: 'phone', label: 'الهاتف', type: 'text' },
   { key: 'location.name', label: 'الموقع', type: 'text' },
   { key: 'actions', label: 'إجراءات', type: 'actions' }
 ];

  canEdit = signal(false);
  canDelete = signal(false);

  constructor(
    private donorService: DonorService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkPermissions();
    this.loadDonors();
  }

  checkPermissions(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.canEdit.set(user.role === 'ADMIN' || user.role === 'ACCOUNTANT');
      this.canDelete.set(user.role === 'ADMIN');
    }
  }

  loadDonors(): void {
    this.loading.set(true);
    const params = {
      page: this.currentPage(),
      limit: 20,
      search: this.searchQuery() || undefined
    };

    this.donorService.getAll(params).subscribe({
      next: (response) => {
        this.donors.set(response.data);
        if (response.meta) {
          this.totalPages.set(response.meta.totalPages);
          this.totalItems.set(response.meta.total);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading donors:', error);
        this.loading.set(false);
      }
    });
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
    this.loadDonors();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadDonors();
  }

  onCreate(): void {
    this.router.navigate(['/donors/new']);
  }

  onView(donor: Donor): void {
    this.router.navigate(['/donors', donor.id]);
  }

  onEdit(donor: Donor): void {
    this.router.navigate(['/donors', donor.id, 'edit']);
  }

  onDeleteClick(donor: Donor): void {
    this.donorToDelete.set(donor);
    this.showDeleteDialog.set(true);
  }

  onDeleteConfirm(confirmed: boolean): void {
    if (confirmed && this.donorToDelete()) {
      const donor = this.donorToDelete()!;
      this.donorService.delete(donor.id).subscribe({
        next: () => {
          this.loadDonors();
          this.showDeleteDialog.set(false);
          this.donorToDelete.set(null);
        },
        error: (error) => {
          console.error('Error deleting donor:', error);
          this.showDeleteDialog.set(false);
        }
      });
    } else {
      this.showDeleteDialog.set(false);
      this.donorToDelete.set(null);
    }
  }

  onActionClick(event: { action: string; row: Donor }): void {
    if (event.action === 'edit' && this.canEdit()) {
      this.onEdit(event.row);
    } else if (event.action === 'delete' && this.canDelete()) {
      this.onDeleteClick(event.row);
    }
  }

  onRowClick(donor: Donor): void {
    this.onView(donor);
  }
}
