import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An error occurred';

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Error: ${error.error.message}`;
      } else {
        // Server-side error
        switch (error.status) {
          case 401:
            // Unauthorized - logout and redirect to login
            errorMessage = 'Unauthorized. Please login again.';
            authService.logout();
            break;
          case 403:
            // Forbidden - access denied
            errorMessage = 'Access denied. You do not have permission.';
            break;
          case 400:
            // Bad request - validation errors
            errorMessage = error.error?.message || 'Invalid request.';
            break;
          case 404:
            // Not found
            errorMessage = 'Resource not found.';
            break;
          case 500:
            // Internal server error
            errorMessage = 'Server error. Please try again later.';
            break;
          default:
            errorMessage = `Error: ${error.message}`;
        }
      }

      console.error('HTTP Error:', errorMessage, error);

      // TODO: Display error message to user (toast/snackbar) - will be added in later prompts

      return throwError(() => new Error(errorMessage));
    })
  );
};
