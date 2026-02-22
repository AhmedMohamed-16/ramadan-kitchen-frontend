import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, Donation } from '../../core/models';

export interface DonationParams {
  page?: number;
  limit?: number;
  donorId?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private readonly endpoint = '/donations';

  constructor(private apiService: ApiService) {}

  getAll(params?: DonationParams): Observable<ApiResponse<Donation[]>> {
    return this.apiService.get<ApiResponse<Donation[]>>(this.endpoint, params);
  }

  getById(id: string): Observable<ApiResponse<Donation>> {
    return this.apiService.get<ApiResponse<Donation>>(`${this.endpoint}/${id}`);
  }

  create(data: Partial<Donation>): Observable<ApiResponse<Donation>> {
    return this.apiService.post<ApiResponse<Donation>>(this.endpoint, data);
  }

  delete(id: string): Observable<ApiResponse<any>> {
    return this.apiService.delete<ApiResponse<any>>(`${this.endpoint}/${id}`);
  }
}
