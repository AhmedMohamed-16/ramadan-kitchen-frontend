import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Dashboard } from './features/dashboard/dashboard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: '',
    component: MainLayout ,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: Dashboard
      },
      {
        path: 'locations',
        loadChildren: () => import('./features/locations/locations.routes').then(m => m.locationRoutes),
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'donors',
        loadChildren: () => import('./features/donors/donors.routes').then(m => m.donorRoutes)
      },
      {
        path: 'donations',
        loadChildren: () => import('./features/donations/donations.routes').then(m => m.donationRoutes)
      },{
        path: 'beneficiaries',
        loadChildren: () =>
          import('./features/beneficiaries/beneficiaries.routes').then(
            (m) => m.beneficiariesRoutes
          ),
      },
        {
    path: 'distribution',
    loadChildren: () =>
      import('./features/distribution/distribution.routes').then(
        (m) => m.distributionRoutes
      ),
  },
  {
    path: 'expenses',
    loadChildren: () =>
      import('./features/expenses/expenses.routes').then(
        (m) => m.expensesRoutes
      ),
  },
  {
    path: 'reports',
    loadChildren: () =>
      import('./features/reports/reports.routes').then(
        (m) => m.reportsRoutes
      ),
  },

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/dashboard'
  }
];
