import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';
import { User, LoginResponse, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  // Signals for reactive state
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => !!this.currentUser());

  constructor(
    private apiService: ApiService,
    private storageService: StorageService,
    private router: Router
  ) {
    this.loadUserFromToken();
  }

  /**
   * Login user with email and password
   */
  login(email: string, password: string): Observable<ApiResponse<LoginResponse>> {
    return this.apiService.post<ApiResponse<LoginResponse>>('/auth/login', { email, password })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.currentUser.set(response.data.user);
            this.storageService.setItem(this.USER_KEY, response.data.user);
          }
        })
      );
  }

  /**
   * Logout user
   */
  logout(): void {
    this.storageService.removeItem(this.TOKEN_KEY);
    this.storageService.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  /**
   * Get stored token
   */
  getToken(): string | null {
    return this.storageService.getItem<string>(this.TOKEN_KEY);
  }

  /**
   * Set token in storage
   */
  setToken(token: string): void {
    this.storageService.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Load user from stored token
   */
  loadUserFromToken(): void {
    const token = this.getToken();
    const user = this.storageService.getItem<User>(this.USER_KEY);

    if (token && user) {
      this.currentUser.set(user);
    }
  }

  /**
   * Check if user has required role
   */
  hasRole(roles: string[]): boolean {
    const user = this.currentUser();
    if (!user) return false;
    return roles.includes(user.role);
  }
}
