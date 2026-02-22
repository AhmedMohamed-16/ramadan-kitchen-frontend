import { Routes } from '@angular/router';
import { AuthLayout  } from '../../layouts/auth-layout/auth-layout';
import { Login  } from './login/login';

export const authRoutes: Routes = [
  {
    path: '',
    component: AuthLayout ,
    children: [
      {
        path: 'login',
        component: Login
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  }
];
