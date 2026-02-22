// src/app/features/beneficiaries/beneficiaries.routes.ts

import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const beneficiariesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./beneficiary-list/beneficiary-list').then(
        (m) => m.BeneficiaryList
      ),
    // All roles can view the list
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./beneficiary-form/beneficiary-form').then(
        (m) => m.BeneficiaryForm
      ),
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] },
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./beneficiary-form/beneficiary-form').then(
        (m) => m.BeneficiaryForm
      ),
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] },
  },
  {
    path: ':id/schedule',
    loadComponent: () =>
      import('./beneficiary-schedule/beneficiary-schedule').then(
        (m) => m.BeneficiarySchedule
      ),
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] },
  },
];
