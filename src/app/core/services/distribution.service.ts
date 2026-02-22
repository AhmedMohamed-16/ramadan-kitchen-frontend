// src/app/features/distribution/services/distribution.service.ts

import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse,  Allocation,
  AllocationUpdatePayload,
  DistributionDayResponse,
  DistributionSummary,
  HomeDeliveriesResponse,
  HomeDeliveryPayload} from '@core/models';

@Injectable({ providedIn: 'root' })
export class DistributionService {
  private api = inject(ApiService);

  // ── Init distribution for a date ──────────────────────────────
  initDistribution(
    date: string,
    notes?: string
  ): Observable<ApiResponse<DistributionDayResponse>> {
    const body: Record<string, string> = {};
    if (notes) body['notes'] = notes;
    return this.api.post<ApiResponse<DistributionDayResponse>>(
      `/distribution/${date}/init`,
      body
    );
  }

  // ── Get distribution + allocations for a date ─────────────────
  getDistribution(
    date: string,
    params: { search?: string; locationId?: string } = {}
  ): Observable<ApiResponse<DistributionDayResponse>> {
    const query: Record<string, string> = {};
    if (params.search) query['search'] = params.search;
    if (params.locationId) query['locationId'] = params.locationId;
    return this.api.get<ApiResponse<DistributionDayResponse>>(
      `/distribution/${date}`,
      query
    );
  }

  // ── Update a single allocation ─────────────────────────────────
  updateAllocation(
    allocationId: string,
    payload: AllocationUpdatePayload
  ): Observable<ApiResponse<Allocation>> {
    return this.api.patch<ApiResponse<Allocation>>(
      `/distribution/allocation/${allocationId}`,
      payload
    );
  }

  // ── Get summary stats for a date ──────────────────────────────
  getSummary(date: string): Observable<ApiResponse<DistributionSummary>> {
    return this.api.get<ApiResponse<DistributionSummary>>(`/distribution/${date}/summary`);
  }

  getHomeDeliveries(date: string, locationId?: string): Observable<ApiResponse<HomeDeliveriesResponse>> {

const params: Record<string, string> = {};
if (locationId) params['locationId'] = locationId;
return this.api.get<ApiResponse<HomeDeliveriesResponse>>(
`/distribution/${date}/home`,
params
);
}
recordHomeDelivery(date: string, dto: HomeDeliveryPayload): Observable<ApiResponse<any>> {
return this.api.post<ApiResponse<any>>(`/distribution/${date}/home`, dto);
}

}
