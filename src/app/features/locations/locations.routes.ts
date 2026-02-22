import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { LocationList  } from './location-list/location-list';
import { LocationForm  } from './location-form/location-form';

export const locationRoutes: Routes = [
  {
    path: '',
    component: LocationList
  },
  {
    path: 'new',
    component: LocationForm ,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: ':id/edit',
    component: LocationForm ,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN'] }
  }
];
