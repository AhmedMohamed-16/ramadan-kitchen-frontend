export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'DISTRIBUTOR' | 'ACCOUNTANT';
  isActive: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
}
