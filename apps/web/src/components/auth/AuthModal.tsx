/**
 * AuthModal - Bottom sheet authentication modal
 * Supports phone entry, OTP verification, and resumes interrupted actions
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoneInput } from './PhoneInput';
import { OtpInput } from './OtpInput';
import { useAuthStore } from '@/lib/auth-store';
import { authApi } from '@/lib/api';
import { Loader2, Phone, Lock, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AuthStep = 'phone' | 'otp' | 'name' | 'success';
export type ResumeAction = 'POST_AD' | 'CONTACT_SELLER' | 'SAVE_LISTING' | 'REPORT' | null;

export interface ResumeData {
  listingId?: string;
  sellerPhone?: string;
  [key: string]: unknown;
}

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resumeAction?: ResumeAction;
  resumeData?: ResumeData;
  onSuccess?: (resumeAction: ResumeAction, resumeData: ResumeData | undefined) => void;
}

export function AuthModal({
  open,
  onOpenChange,
  resumeAction = null,
  resumeData = {},
  onSuccess,
}: AuthModalProps) {
  const { setAuth } = useAuthStore();
  const [step, setStep] = useState<AuthStep>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [otpId, setOtpId] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  
  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setStep('phone');
      setPhone('');
      setOtp('');
      setName('');
      setError(null);
      setSuccessMessage(null);
      setOtpId(null);
      setResendTimer(0);
    }
  }, [open]);
  
  // Resend timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendTimer]);
  
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    try {
      const response = await authApi.requestOtp(phone);
      setOtpId(response.otpId);
      setStep('otp');
      setResendTimer(60); // 60 seconds cooldown
    } catch (err: any) {
      setError(err.message || 'Failed to send code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    
    setError(null);
    setIsLoading(true);
    
    try {
      const response = await authApi.verifyOtp(phone, otp, name || undefined, resumeAction || undefined, resumeData);
      setAuth(response.user, response.accessToken, response.refreshToken);
      
      // Dispatch auth success event for hooks
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth-success', { detail: { user: response.user } }));
      }
      
      setStep('success');
      setSuccessMessage('Welcome to BAZ Marketplace!');
      
      // Call onSuccess callback after a short delay
      setTimeout(() => {
        onSuccess?.(resumeAction, resumeData);
        onOpenChange(false);
      }, 1500);
    } catch (err: any) {
      if (err.status === 400 && err.code === 'OTP_INVALID_OR_EXPIRED') {
        setError('Code expired. Please request a new one.');
        setStep('phone');
        setOtp('');
      } else {
        setError(err.message || 'Invalid code. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleResend = async () => {
    if (resendTimer > 0) return;
    
    setError(null);
    setIsLoading(true);
    setOtp('');
    
    try {
      const response = await authApi.requestOtp(phone);
      setOtpId(response.otpId);
      setResendTimer(60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleBack = () => {
    if (step === 'otp') {
      setStep('phone');
      setOtp('');
      setError(null);
    } else if (step === 'name') {
      setStep('otp');
      setError(null);
    }
  };
  
  const renderPhoneStep = () => (
    <form onSubmit={handlePhoneSubmit} className="space-y-4">
      <div className="text-center mb-4">
        <Phone className="mx-auto h-12 w-12 text-primary-500" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold">Enter your phone number</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          We'll send you a 6-digit verification code
        </p>
      </div>
      
      <PhoneInput
        id="phone"
        value={phone}
        onPhoneChange={setPhone}
        error={error || undefined}
        disabled={isLoading}
        required
        autoFocus
      />
      
      <Button type="submit" className="w-full" size="lg" disabled={isLoading || phone.length < 9}>
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          'Send Code'
        )}
      </Button>
    </form>
  );
  
  const renderOtpStep = () => (
    <form onSubmit={handleOtpSubmit} className="space-y-4">
      <div className="text-center mb-4">
        <Lock className="mx-auto h-12 w-12 text-primary-500" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold">Enter verification code</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          We sent a 6-digit code to <strong>{phone}</strong>
        </p>
      </div>
      
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      
      <OtpInput
        length={6}
        onChange={setOtp}
        onComplete={(code) => handleOtpSubmit({ preventDefault: () => {} } as React.FormEvent)}
        error={error || undefined}
        disabled={isLoading}
        autoFocus
      />
      
      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        <span>Didn't receive the code? </span>
        <button
          type="button"
          onClick={handleResend}
          disabled={resendTimer > 0 || isLoading}
          className={cn(
            'font-medium underline',
            resendTimer > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-primary-500 hover:text-primary-600'
          )}
        >
          {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
        </button>
      </div>
      
      <Button
        type="button"
        variant="ghost"
        onClick={handleBack}
        disabled={isLoading}
        className="w-full"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Change phone number
      </Button>
    </form>
  );
  
  const renderNameStep = () => (
    <form onSubmit={handleOtpSubmit} className="space-y-4">
      <div className="text-center mb-4">
        <Lock className="mx-auto h-12 w-12 text-primary-500" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold">What's your name?</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          This will be shown on your listings and messages
        </p>
      </div>
      
      <div>
        <Label htmlFor="name" className="block text-sm font-medium mb-1.5">
          Name
        </Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          autoFocus
          disabled={isLoading}
        />
      </div>
      
      <Button type="submit" className="w-full" size="lg" disabled={isLoading || !name.trim()}>
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Continuing...
          </>
        ) : (
          'Continue'
        )}
      </Button>
    </form>
  );
  
  const renderSuccessStep = () => (
    <div className="text-center space-y-4">
      <CheckCircle className="mx-auto h-16 w-16 text-green-500" aria-hidden="true" />
      <h3 className="text-lg font-semibold">Welcome to BAZ!</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">{successMessage}</p>
      <p className="text-xs text-gray-400">Redirecting...</p>
    </div>
  );
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'max-w-sm sm:max-w-md',
          'fixed bottom-0 left-0 right-0 mx-auto',
          'rounded-t-[1.5rem] border-t-0 shadow-2xl',
          'animate-slide-up',
          'max-h-[90vh] overflow-y-auto'
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <DialogTitle className="text-lg font-semibold">Verify your phone</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
        <DialogDescription className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {resumeAction && (
            <>
              Completing verification to {resumeAction.toLowerCase().replace('_', ' ')}...
            </>
          )}
        </DialogDescription>
        
        {step === 'phone' && renderPhoneStep()}
        {step === 'otp' && renderOtpStep()}
        {step === 'name' && renderNameStep()}
        {step === 'success' && renderSuccessStep()}
      </DialogContent>
    </Dialog>
  );
}