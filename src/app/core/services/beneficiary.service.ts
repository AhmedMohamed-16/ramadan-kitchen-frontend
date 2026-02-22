import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, Beneficiary, BeneficiaryFilters, BeneficiarySchedule  } from '../../core/models/index';

@Injectable({ providedIn: 'root' })
export class BeneficiaryService {
  private api = inject(ApiService);

  getAll(filters: BeneficiaryFilters = {}): Observable<ApiResponse<Beneficiary[]>> {
    const params: Record<string, string | number | boolean> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? 20,
    };

    if (filters.search)     params['search']     = filters.search;
    if (filters.locationId) params['locationId'] = filters.locationId;
    if (filters.mealType)   params['mealType']   = filters.mealType;  // بدل needLevel
    if (filters.isActive !== null && filters.isActive !== undefined) {
      params['isActive'] = filters.isActive;
    }

    return this.api.get<ApiResponse<Beneficiary[]>>('/beneficiaries', params);
  }

  getById(id: string): Observable<ApiResponse<Beneficiary>> {
    return this.api.get<ApiResponse<Beneficiary>>(`/beneficiaries/${id}`);
  }

  create(data: Partial<Beneficiary>): Observable<ApiResponse<Beneficiary>> {
    return this.api.post<ApiResponse<Beneficiary>>('/beneficiaries', data);
  }

  update(id: string, data: Partial<Beneficiary>): Observable<ApiResponse<Beneficiary>> {
    return this.api.patch<ApiResponse<Beneficiary>>(`/beneficiaries/${id}`, data);
  }

  toggleStatus(id: string, isActive: boolean): Observable<ApiResponse<Beneficiary>> {
    return this.api.patch<ApiResponse<Beneficiary>>(`/beneficiaries/${id}/status`, { isActive });
  }

  getSchedule(id: string): Observable<ApiResponse<BeneficiarySchedule>> {
    return this.api.get<ApiResponse<BeneficiarySchedule>>(`/beneficiaries/${id}/schedule`);
  }

  updateSchedule(id: string, days: number[]): Observable<ApiResponse<BeneficiarySchedule>> {
    return this.api.put<ApiResponse<BeneficiarySchedule>>(`/beneficiaries/${id}/schedule`, { days });
  }
}
