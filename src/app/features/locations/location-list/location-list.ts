import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LocationService } from '../../../core/services/location.service';
import { Location } from '../../../core/models';
import { Table, TableColumn, ConfirmDialog } from '../../../shared/index';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule, Table, ConfirmDialog],
  templateUrl: './location-list.html',
  styleUrls: ['./location-list.scss']
})
export class LocationList implements OnInit {
  locations = signal<Location[]>([]);
  loading = signal(false);
  showDeleteDialog = signal(false);
  locationToDelete = signal<Location | null>(null);

  columns: TableColumn[] = [
   { key: 'name', label: 'الاسم', type: 'text' },
   { key: 'description', label: 'الوصف', type: 'text' },
   { key: 'createdAt', label: 'تاريخ الإنشاء', type: 'date' },
   { key: 'actions', label: 'إجراءات', type: 'actions' }
 ];

  constructor(
    private locationService: LocationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadLocations();
  }

  loadLocations(): void {
    this.loading.set(true);
    this.locationService.getAll().subscribe({
      next: (response) => {
        this.locations.set(response.data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading locations:', error);
        this.loading.set(false);
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/locations/new']);
  }

  onEdit(location: Location): void {
    this.router.navigate(['/locations', location.id, 'edit']);
  }

  onDeleteClick(location: Location): void {
    this.locationToDelete.set(location);
    this.showDeleteDialog.set(true);
  }

  onDeleteConfirm(confirmed: boolean): void {
    if (confirmed && this.locationToDelete()) {
      const location = this.locationToDelete()!;
      this.locationService.delete(location.id).subscribe({
        next: () => {
          this.loadLocations();
          this.showDeleteDialog.set(false);
          this.locationToDelete.set(null);
        },
        error: (error) => {
          console.error('Error deleting location:', error);
          this.showDeleteDialog.set(false);
        }
      });
    } else {
      this.showDeleteDialog.set(false);
      this.locationToDelete.set(null);
    }
  }

  onActionClick(event: { action: string; row: Location }): void {
    if (event.action === 'edit') {
      this.onEdit(event.row);
    } else if (event.action === 'delete') {
      this.onDeleteClick(event.row);
    }
  }
}
