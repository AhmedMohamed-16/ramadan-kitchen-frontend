import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { DonorService } from '../../../core/services/index';
import { Donor } from '../../../core/models';
import { ConfirmDialog } from '../../../shared/index';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-donor-detail',
  standalone: true,
  imports: [CommonModule, ConfirmDialog],
  templateUrl: './donor-detail.html',
  styleUrls: ['./donor-detail.scss']
})
export class DonorDetail implements OnInit {
  donor = signal<Donor | null>(null);
  loading = signal(false);
  showDeleteDialog = signal(false);

  canEdit = signal(false);
  canDelete = signal(false);

  constructor(
    private donorService: DonorService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.checkPermissions();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDonor(id);
    }
  }

  checkPermissions(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.canEdit.set(user.role === 'ADMIN' || user.role === 'ACCOUNTANT');
      this.canDelete.set(user.role === 'ADMIN');
    }
  }

  loadDonor(id: string): void {
    this.loading.set(true);
    this.donorService.getById(id).subscribe({
      next: (response) => {
        this.donor.set(response.data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading donor:', error);
        this.loading.set(false);
      }
    });
  }

  onEdit(): void {
    const donor = this.donor();
    if (donor) {
      this.router.navigate(['/donors', donor.id, 'edit']);
    }
  }

  onDeleteClick(): void {
    this.showDeleteDialog.set(true);
  }

  onDeleteConfirm(confirmed: boolean): void {
    if (confirmed && this.donor()) {
      const donor = this.donor()!;
      this.donorService.delete(donor.id).subscribe({
        next: () => {
          this.router.navigate(['/donors']);
        },
        error: (error) => {
          console.error('Error deleting donor:', error);
          this.showDeleteDialog.set(false);
        }
      });
    } else {
      this.showDeleteDialog.set(false);
    }
  }

  onBack(): void {
    this.router.navigate(['/donors']);
  }
}
