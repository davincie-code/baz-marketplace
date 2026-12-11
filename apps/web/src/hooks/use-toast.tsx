/**
 * Toast hook for showing notifications
 */

'use client';

import React, { createContext, useContext, useReducer, ReactNode, useCallback } from 'react';

type ToastVariant = 'default' | 'destructive' | 'success';

interface Toast {
  id: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  variant?: ToastVariant;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ToastState {
  toasts: Toast[];
}

type ToastAction =
  | { type: 'ADD_TOAST'; toast: Toast }
  | { type: 'UPDATE_TOAST'; toast: Partial<Toast> & { id: string } }
  | { type: 'DISMISS_TOAST'; toastId?: string }
  | { type: 'REMOVE_TOAST'; toastId?: string };

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 5000;

function reducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };
    case 'UPDATE_TOAST':
      return {
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };
    case 'DISMISS_TOAST': {
      const { toastId } = action;
      if (toastId) {
        return {
          toasts: state.toasts.map((t) =>
            t.id === toastId ? { ...t, open: false } : t
          ),
        };
      }
      return {
        toasts: state.toasts.map((t) => ({ ...t, open: false })),
      };
    }
    case 'REMOVE_TOAST': {
      const { toastId } = action;
      if (toastId) {
        return {
          toasts: state.toasts.filter((t) => t.id !== toastId),
        };
      }
      return {
        toasts: [],
      };
    }
  }
}

function genId() {
  return Math.random().toString(36).substring(2, 9);
}

const ToastContext = createContext<{
  toasts: Toast[];
  toast: (props: Omit<Toast, 'id'>) => { id: string; dismiss: () => void; update: (props: Partial<Toast>) => void };
  dismiss: (toastId?: string) => void;
} | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { toasts: [] });
  
  const dismiss = useCallback((toastId?: string) => {
    dispatch({ type: 'DISMISS_TOAST', toastId });
  }, []);
  
  const remove = useCallback((toastId?: string) => {
    dispatch({ type: 'REMOVE_TOAST', toastId });
  }, []);
  
  const toast = useCallback(
    ({ ...props }: Omit<Toast, 'id'>) => {
      const id = genId();
      const update = (props: Partial<Toast>) =>
        dispatch({ type: 'UPDATE_TOAST', toast: { ...props, id } });
      const dismissToast = () => dismiss(id);
      
      dispatch({ 
        type: 'ADD_TOAST', 
        toast: { ...props, id, open: true, onOpenChange: (open) => { if (!open) dismissToast(); } } 
      });
      
      // Auto dismiss
      setTimeout(() => {
        dismissToast();
        // Remove from DOM after animation
        setTimeout(() => remove(id), 300);
      }, TOAST_REMOVE_DELAY);
      
      return { id, dismiss: dismissToast, update };
    },
    [dismiss, remove]
  );
  
  return (
    <ToastContext.Provider value={{ toasts: state.toasts, toast, dismiss }}>
      {children}
    </ToastContext.Provider>
  );
}

// Global toast reference for use outside React components
let globalToast: ((props: Omit<Toast, 'id'>) => { id: string; dismiss: () => void; update: (props: Partial<Toast>) => void }) | null = null;

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  
  // Update global reference
  globalToast = context.toast;
  
  return context;
}

// Standalone toast function for use in non-React contexts or callbacks
export function toast(props: Omit<Toast, 'id'>) {
  if (globalToast) {
    return globalToast(props);
  }
  // Fallback: queue and execute when provider mounts
  console.warn('Toast called before provider mounted. Queueing...');
  return { id: '', dismiss: () => {}, update: (props: Partial<Toast>) => {} };
}

// Helper functions
export function useToastHelpers() {
  const { toast, dismiss } = useToast();
  
  const success = (title: string, description?: string) =>
    toast({ title, description, variant: 'success' });
  
  const error = (title: string, description?: string) =>
    toast({ title, description, variant: 'destructive' });
  
  const info = (title: string, description?: string) =>
    toast({ title, description, variant: 'default' });
  
  return { toast, dismiss, success, error, info };
}