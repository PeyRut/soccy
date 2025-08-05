import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export class AuthService {
  private static readonly TOKEN_KEY = 'soc_auth_token';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest('POST', '/api/auth/login', credentials);
    const data = await response.json();
    
    this.setToken(data.token);
    return data;
  }

  static async verify(): Promise<{ user: User }> {
    const response = await apiRequest('POST', '/api/auth/verify');
    return response.json();
  }

  static logout(): void {
    this.removeToken();
    window.location.href = '/login';
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
