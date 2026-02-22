import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, Donor } from '../../core/models';

export interface DonorParams {
  page?: number;
  limit?: number;
  search?: string;
  locationId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DonorService {
  private readonly endpoint = '/donors';

  constructor(private apiService: ApiService) {}

  getAll(params?: DonorParams): Observable<ApiResponse<Donor[]>> {
    return this.apiService.get<ApiResponse<Donor[]>>(this.endpoint, params);
  }

  getById(id: string): Observable<ApiResponse<Donor>> {
    return this.apiService.get<ApiResponse<Donor>>(`${this.endpoint}/${id}`);
  }

  create(data: Partial<Donor>): Observable<ApiResponse<Donor>> {
    return this.apiService.post<ApiResponse<Donor>>(this.endpoint, data);
  }

  update(id: string, data: Partial<Donor>): Observable<ApiResponse<Donor>> {
    return this.apiService.patch<ApiResponse<Donor>>(`${this.endpoint}/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<any>> {
    return this.apiService.delete<ApiResponse<any>>(`${this.endpoint}/${id}`);
  }
}
