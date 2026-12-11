/**
 * useAuth - Hook for accessing authentication state
 */

'use client';

import { useAuthStore } from '@/lib/auth-store';

export function useAuth() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  
  return {
    user,
    isAuthenticated,
    isLoading,
  };
}