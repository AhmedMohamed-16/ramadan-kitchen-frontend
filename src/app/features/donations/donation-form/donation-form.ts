import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DonationService,DonorService } from '../../../core/services/index';
import { Donor } from '../../../core/models';
import { SearchBar  } from '../../../shared/index';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-donation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SearchBar ],
  templateUrl: './donation-form.html',
  styleUrls: ['./donation-form.scss']
})
export class DonationForm implements OnInit {
  donationForm: FormGroup;
  loading = signal(false);
  donors = signal<Donor[]>([]);
  searchingDonors = signal(false);
  selectedDonor = signal<Donor | null>(null);

  private donorSearchSubject = new Subject<string>();

 
 paymentMethods = [
 { value: 'CASH', label: 'نقدي' },
 { value: 'BANK_TRANSFER', label: 'تحويل بنكي' },
 { value: 'CHECK', label: 'شيك' },
 { value: 'OTHER', label: 'أخرى' }
 ];

  constructor(
    private fb: FormBuilder,
    private donationService: DonationService,
    private donorService: DonorService,
    private router: Router
  ) {
    this.donationForm = this.fb.group({
      donorId: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      date: [this.getTodayDate(), Validators.required],
      paymentMethod: [''],
      notes: ['']
    });

    // Setup donor search with debounce
    this.donorSearchSubject
      .pipe(debounceTime(300))
      .subscribe(query => {
        this.searchDonors(query);
      });
  }

  ngOnInit(): void {
    this.loadDonors();
  }

  getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  loadDonors(): void {
    this.donorService.getAll({ limit: 10 }).subscribe({
      next: (response) => {
        this.donors.set(response.data);
      },
      error: (error) => {
        console.error('Error loading donors:', error);
      }
    });
  }

  onDonorSearch(query: string): void {
    this.donorSearchSubject.next(query);
  }

  searchDonors(query: string): void {
    if (!query || query.length < 2) {
      this.loadDonors();
      return;
    }

    this.searchingDonors.set(true);
    this.donorService.getAll({ search: query, limit: 10 }).subscribe({
      next: (response) => {
        this.donors.set(response.data);
        this.searchingDonors.set(false);
      },
      error: (error) => {
        console.error('Error searching donors:', error);
        this.searchingDonors.set(false);
      }
    });
  }

  onDonorSelect(donorId: string): void {
    const donor = this.donors().find(d => d.id === donorId);
    this.selectedDonor.set(donor || null);
    this.donationForm.patchValue({ donorId });
  }

  onSubmit(): void {
    if (this.donationForm.invalid) {
      this.donationForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formData = this.donationForm.value;

    this.donationService.create(formData).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/donations']);
      },
      error: (error) => {
        console.error('Error creating donation:', error);
        this.loading.set(false);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/donations']);
  }

  get donorId() {
    return this.donationForm.get('donorId');
  }

  get amount() {
    return this.donationForm.get('amount');
  }

  get date() {
    return this.donationForm.get('date');
  }
}
