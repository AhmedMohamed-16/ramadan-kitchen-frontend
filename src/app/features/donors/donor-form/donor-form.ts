import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router'; 
import { LocationService,DonorService } from '../../../core/services/index';
import { Location } from '../../../core/models';

@Component({
  selector: 'app-donor-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './donor-form.html',
  styleUrls: ['./donor-form.scss']
})
export class DonorForm implements OnInit {
  donorForm: FormGroup;
  loading = signal(false);
  isEditMode = signal(false);
  donorId = signal<string | null>(null);
  locations = signal<Location[]>([]);

  constructor(
    private fb: FormBuilder,
    private donorService: DonorService,
    private locationService: LocationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.donorForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(100)]],
      phone: ['', [Validators.required, Validators.maxLength(20)]],
      locationId: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadLocations();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.donorId.set(id);
      this.loadDonor(id);
    }
  }

  loadLocations(): void {
    this.locationService.getAll().subscribe({
      next: (response) => {
        this.locations.set(response.data);
      },
      error: (error) => {
        console.error('Error loading locations:', error);
      }
    });
  }

  loadDonor(id: string): void {
    this.loading.set(true);
    this.donorService.getById(id).subscribe({
      next: (response) => {
        this.donorForm.patchValue({
          fullName: response.data.fullName,
          phone: response.data.phone,
          locationId: response.data.locationId,
          notes: response.data.notes || ''
        });
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading donor:', error);
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.donorForm.invalid) {
      this.donorForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formData = this.donorForm.value;

    const request = this.isEditMode()
      ? this.donorService.update(this.donorId()!, formData)
      : this.donorService.create(formData);

    request.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/donors']);
      },
      error: (error) => {
        console.error('Error saving donor:', error);
        this.loading.set(false);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/donors']);
  }

  get fullName() {
    return this.donorForm.get('fullName');
  }

  get phone() {
    return this.donorForm.get('phone');
  }

  get locationId() {
    return this.donorForm.get('locationId');
  }

  get notes() {
    return this.donorForm.get('notes');
  }
}
