import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { DonorList} from './donor-list/donor-list';
import { DonorForm } from './donor-form/donor-form';
import { DonorDetail } from './donor-detail/donor-detail';

export const donorRoutes: Routes = [
  {
    path: '',
    component: DonorList
  },
  {
    path: 'new',
    component: DonorForm,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] }
  },
  {
    path: ':id',
    component: DonorDetail
  },
  {
    path: ':id/edit',
    component: DonorForm,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] }
  }
];
