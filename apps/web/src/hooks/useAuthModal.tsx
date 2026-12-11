/**
 * useAuthModal - Hook for managing auth modal state
 */

'use client';

import { useState, useCallback } from 'react';
import type { ResumeAction, ResumeData } from '@/components/auth/AuthModal';

interface UseAuthModalReturn {
  isOpen: boolean;
  open: (resumeAction?: ResumeAction, resumeData?: ResumeData) => void;
  openAuthModal: (resumeAction?: ResumeAction, resumeData?: ResumeData) => void;
  close: () => void;
  resumeAction: ResumeAction;
  resumeData: ResumeData;
}

export function useAuthModal(): UseAuthModalReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [resumeAction, setResumeAction] = useState<ResumeAction>(null);
  const [resumeData, setResumeData] = useState<ResumeData>({});
  
  const open = useCallback((action?: ResumeAction, data?: ResumeData) => {
    setResumeAction(action || null);
    setResumeData(data || {});
    setIsOpen(true);
  }, []);
  
  const close = useCallback(() => {
    setIsOpen(false);
    // Clear resume data after a short delay to allow modal to close
    setTimeout(() => {
      setResumeAction(null);
      setResumeData({});
    }, 300);
  }, []);
  
  return {
    isOpen,
    open,
    openAuthModal: open, // Alias for backward compatibility
    close,
    resumeAction,
    resumeData,
  };
}

/**
 * Hook for components that need to trigger auth before an action
 */
export function useAuthAction() {
  const { open, close, resumeAction, resumeData } = useAuthModal();
  
  const withAuth = useCallback(
    async <T,>(
      action: ResumeAction,
      data: ResumeData,
      callback: () => Promise<T> | T
    ): Promise<T | null> => {
      // Check if user is authenticated
      const { isAuthenticated } = await import('@/lib/auth-store').then(m => m.useAuthStore.getState());
      
      if (isAuthenticated) {
        return callback();
      }
      
      // Not authenticated - open modal and wait
      return new Promise((resolve) => {
        const handleSuccess = () => {
          // Clean up listener
          window.removeEventListener('auth-success', handleSuccess);
          resolve(callback());
        };
        
        window.addEventListener('auth-success', handleSuccess as EventListener);
        open(action, data);
      }) as Promise<T | null>;
    },
    [open]
  );
  
  return {
    open,
    close,
    resumeAction,
    resumeData,
    withAuth,
  };
}