import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AuthService, User, LoginCredentials } from '../lib/auth';
import { useLocation } from 'wouter';
import { useToast } from './use-toast';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Verify existing token on app load
  const { data: authData, isLoading } = useQuery({
    queryKey: ['/api/auth/verify'],
    enabled: AuthService.isAuthenticated(),
    retry: false,
    staleTime: Infinity,
  });

  // Update user state when auth data changes
  useEffect(() => {
    if (authData?.user) {
      setUser(authData.user);
    }
  }, [authData]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => AuthService.login(credentials),
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['/api/auth/verify'], { user: data.user });
      setLocation('/dashboard');
      toast({
        title: "Welcome back!",
        description: `Logged in as ${data.user.username}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  const login = async (credentials: LoginCredentials) => {
    await loginMutation.mutateAsync(credentials);
  };

  const logout = () => {
    AuthService.logout();
    setUser(null);
    queryClient.clear();
    setLocation('/login');
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    const currentPath = window.location.pathname;
    if (!isLoading && !user && currentPath !== '/login') {
      setLocation('/login');
    }
  }, [user, isLoading, setLocation]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };

  return React.createElement(
    AuthContext.Provider,
    { value },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}