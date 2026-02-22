import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { DonationList  } from './donation-list/donation-list';
import { DonationForm  } from './donation-form/donation-form';

export const donationRoutes: Routes = [
  {
    path: '',
    component: DonationList
  },
  {
    path: 'new',
    component: DonationForm ,
    canActivate: [roleGuard],
    data: { roles: ['ADMIN', 'ACCOUNTANT'] }
  }
];
