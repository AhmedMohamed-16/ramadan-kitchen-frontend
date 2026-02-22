// src/app/features/expenses/services/expense.service.ts

import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../services/api.service';
import { ApiResponse } from '../models/api-response.model';
import { Expense, ExpenseFilters } from '../models/expense.model';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private api = inject(ApiService);

  getAll(filters: ExpenseFilters = {}): Observable<ApiResponse<Expense[]>> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? 20,
    };

    if (filters.category) params['category'] = filters.category;
    if (filters.startDate) params['startDate'] = filters.startDate;
    if (filters.endDate) params['endDate'] = filters.endDate;

    return this.api.get<ApiResponse<Expense[]>>('/expenses', params);
  }

  getById(id: string): Observable<ApiResponse<Expense>> {
    return this.api.get<ApiResponse<Expense>>(`/expenses/${id}`);
  }

  create(data: Partial<Expense>): Observable<ApiResponse<Expense>> {
    return this.api.post<ApiResponse<Expense>>('/expenses', data);
  }

  update(id: string, data: Partial<Expense>): Observable<ApiResponse<Expense>> {
    return this.api.patch<ApiResponse<Expense>>(`/expenses/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<any>> {
    return this.api.delete(`/expenses/${id}`);
  }

  /** Export expenses as Excel file (blob download) */
 exportExcel(filters: ExpenseFilters = {}): Observable<Blob> {
  const params: Record<string, string> = {};
  if (filters.category) params['category'] = filters.category;
  if (filters.startDate) params['startDate'] = filters.startDate;
  if (filters.endDate) params['endDate'] = filters.endDate;

  const queryString = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

  const path = `/exports/expenses${queryString ? '?' + queryString : ''}`;

  return this.api.getBlob(path); // ✅ delegate to ApiService
}

}
