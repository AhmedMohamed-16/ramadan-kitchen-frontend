import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const expensesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./expense-list/expense-list').then(
        (m) => m.ExpenseList
      ),
    // All authenticated roles can view expenses
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./expense-form/expense-form').then(
        (m) => m.ExpenseForm
      ),
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] },
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./expense-form/expense-form').then(
        (m) => m.ExpenseForm
      ),
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] },
  },
];
