/**
 * OtpInput - 6-digit OTP code input with auto-focus
 */

'use client';

import React, { forwardRef, useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface OtpInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  length?: number;
  onComplete?: (code: string) => void;
  onChange?: (code: string) => void;
  value?: string;
  error?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}

export const OtpInput = forwardRef<HTMLDivElement, OtpInputProps>(
  (
    {
      length = 6,
      onComplete,
      onChange,
      value,
      error,
      autoFocus = true,
      disabled = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    // Use controlled or uncontrolled mode
    const isControlled = value !== undefined;
    const [internalValues, setInternalValues] = useState<string[]>(Array(length).fill(''));
    
    const values = isControlled ? value.split('').map((c, i) => (i < length ? c : '')) : internalValues;
    const setValues = isControlled 
      ? (newValues: string[]) => onChange?.(newValues.join(''))
      : setInternalValues;
    
    const inputsRef = useRef<(HTMLInputElement | null)[]>(Array(length).fill(null));
    
    // Focus first input on mount
    useEffect(() => {
      if (autoFocus && inputsRef.current[0]) {
        inputsRef.current[0].focus();
      }
    }, [autoFocus]);
    
    // Check if all filled
    const isComplete = values.every(v => v.length === 1);
    
    useEffect(() => {
      if (isComplete && onComplete) {
        onComplete(values.join(''));
      }
    }, [isComplete, values, onComplete]);
    
    const handleChange = (index: number, value: string) => {
      // Only allow digits
      const digit = value.replace(/\D/g, '');
      if (digit.length > 1) return;
      
      const newValues = [...values];
      newValues[index] = digit;
      setValues(newValues);
      
      // Auto-focus next input
      if (digit && index < length - 1 && inputsRef.current[index + 1]) {
        inputsRef.current[index + 1]!.focus();
      }
    };
    
    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !values[index] && index > 0) {
        // Focus previous input on backspace
        if (inputsRef.current[index - 1]) {
          inputsRef.current[index - 1]!.focus();
        }
      } else if (e.key === 'ArrowLeft' && index > 0) {
        inputsRef.current[index - 1]?.focus();
      } else if (e.key === 'ArrowRight' && index < length - 1) {
        inputsRef.current[index + 1]?.focus();
      }
    };
    
    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
      
      const newValues = pasted.split('').map((d, i) => (i < length ? d : ''));
      // Pad with empty strings
      while (newValues.length < length) newValues.push('');
      
      setValues(newValues);
      
      // Focus last filled or next empty
      const lastFilled = newValues.findLastIndex(v => v.length === 1);
      const nextIndex = Math.min(lastFilled + 1, length - 1);
      if (inputsRef.current[nextIndex]) {
        inputsRef.current[nextIndex]!.focus();
      }
      
      if (isComplete && onComplete) {
        onComplete(newValues.join(''));
      }
    };
    
    return (
      <div
        ref={ref}
        id={id}
        className={cn('flex gap-2', className)}
        role="group"
        aria-label="One-time passcode"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={useCallback((el: HTMLInputElement | null) => { inputsRef.current[i] = el; }, [i])}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={values[i]}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            disabled={disabled}
            autoComplete="one-time-code"
            aria-label={`Digit ${i + 1}`}
            className={cn(
              'w-10 h-12 text-center text-xl font-medium',
              'border rounded-lg bg-white dark:bg-gray-800',
              'text-gray-900 dark:text-gray-100',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600',
              values[i] && 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            )}
            {...props}
          />
        ))}
      </div>
    );
  }
);

OtpInput.displayName = 'OtpInput';