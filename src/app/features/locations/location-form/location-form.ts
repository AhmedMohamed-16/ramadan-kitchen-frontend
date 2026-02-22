import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LocationService } from '../../../core/services/location.service';

@Component({
  selector: 'app-location-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './location-form.html',
  styleUrls: ['./location-form.scss']
})
export class LocationForm implements OnInit {
  locationForm: FormGroup;
  loading = signal(false);
  isEditMode = signal(false);
  locationId = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private locationService: LocationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.locationForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.locationId.set(id);
      this.loadLocation(id);
    }
  }

  loadLocation(id: string): void {
    this.loading.set(true);
    this.locationService.getById(id).subscribe({
      next: (response) => {
        this.locationForm.patchValue({
          name: response.data.name,
          description: response.data.description || ''
        });
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading location:', error);
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.locationForm.invalid) {
      this.locationForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formData = this.locationForm.value;

    const request = this.isEditMode()
      ? this.locationService.update(this.locationId()!, formData)
      : this.locationService.create(formData);

    request.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/locations']);
      },
      error: (error) => {
        console.error('Error saving location:', error);
        this.loading.set(false);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/locations']);
  }

  get name() {
    return this.locationForm.get('name');
  }

  get description() {
    return this.locationForm.get('description');
  }
}
