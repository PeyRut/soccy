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
  user: User;
}

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest('POST', '/api/auth/login', credentials);
    return response.json();
  }

  static async logout(): Promise<void> {
    await apiRequest('POST', '/api/auth/logout');
    window.location.href = '/login';
  }

  static async me(): Promise<{ user: User | null }> {
    try {
      const response = await apiRequest('GET', '/api/auth/me');
      if (response.ok) {
        return await response.json();
      }
      return { user: null };
    } catch (error) {
      return { user: null };
    }
  }
}
