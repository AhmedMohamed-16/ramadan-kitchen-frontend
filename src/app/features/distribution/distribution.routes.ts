// src/app/features/distribution/distribution.routes.ts

import { Routes } from '@angular/router';

export const distributionRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./distribution-day/distribution-day').then(
        (m) => m.DistributionDay
      ),
    // All authenticated roles can access distribution
  },

      {
    path: 'home',
    loadComponent: () =>
    import('./home-distribution/home-distribution').then(
    (m) => m.HomeDistribution
    ),
    },

];
