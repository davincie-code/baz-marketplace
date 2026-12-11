/**
 * Auth Provider - React Context for authentication
 */

'use client';

import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore } from './auth-store';
import type { User } from './auth-store';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated, setAuth, clearAuth, checkAuth, logout, setUser } = useAuthStore();
  
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  
  const login = (user: User, accessToken: string, refreshToken: string) => {
    setAuth(user, accessToken, refreshToken);
  };
  
  const refreshUser = async () => {
    const response = await fetch('/api/auth/me', { credentials: 'include' });
    if (response.ok) {
      const data = await response.json();
      setUser(data.user);
    }
  };
  
  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated,
      login,
      logout,
      refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}