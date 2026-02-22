import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ApiResponse, Location } from '../../core/models';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private readonly endpoint = '/locations';

  constructor(private apiService: ApiService) {}

  getAll(): Observable<ApiResponse<Location[]>> {
    return this.apiService.get<ApiResponse<Location[]>>(this.endpoint);
  }

  getById(id: string): Observable<ApiResponse<Location>> {
    return this.apiService.get<ApiResponse<Location>>(`${this.endpoint}/${id}`);
  }

  create(data: Partial<Location>): Observable<ApiResponse<Location>> {
    return this.apiService.post<ApiResponse<Location>>(this.endpoint, data);
  }

  update(id: string, data: Partial<Location>): Observable<ApiResponse<Location>> {
    return this.apiService.patch<ApiResponse<Location>>(`${this.endpoint}/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<any>> {
    return this.apiService.delete<ApiResponse<any>>(`${this.endpoint}/${id}`);
  }
}
