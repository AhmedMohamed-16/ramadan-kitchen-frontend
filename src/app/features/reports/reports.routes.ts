
import { Routes } from '@angular/router';

export const reportsRoutes: Routes = [
  {
    path: '',
    redirectTo: 'daily',
    pathMatch: 'full',
  },
  {
    path: 'daily',
    loadComponent: () =>
      import('./daily-report/daily-report').then(
        (m) => m.DailyReport
      ),
  },
  {
    path: 'period',
    loadComponent: () =>
      import('./period-report/period-report').then(
        (m) => m.PeriodReport
      ),
  },
];


