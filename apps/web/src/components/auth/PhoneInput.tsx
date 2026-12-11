/**
 * PhoneInput - Ethiopian phone number input with validation
 */

'use client';

import React, { forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';
import * as z from 'zod';

interface PhoneInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  onPhoneChange?: (phone: string) => void;
  countryCode?: string;
  placeholder?: string;
}

const phoneSchema = z.string().min(1, 'Phone number is required');

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      label = 'Phone Number',
      error,
      onPhoneChange,
      countryCode = '+251',
      placeholder = '9XX XXX XXXX',
      className,
      disabled,
      required = true,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useState('');
    const [displayValue, setDisplayValue] = useState('');
    
    // Format Ethiopian phone number on input
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let input = e.target.value.replace(/\D/g, ''); // Keep only digits
      
      // Handle different input formats
      if (input.startsWith('251')) {
        input = input.slice(3);
      } else if (input.startsWith('0')) {
        input = input.slice(1);
      }
      
      // Limit to 9 digits (Ethiopian mobile without country code)
      if (input.length > 9) {
        input = input.slice(0, 9);
      }
      
      // Format for display: 9XX XXX XXXX
      let formatted = '';
      if (input.length > 0) {
        formatted = input.slice(0, 3);
        if (input.length > 3) {
          formatted += ` ${input.slice(3, 6)}`;
          if (input.length > 6) {
            formatted += ` ${input.slice(6, 9)}`;
          }
        }
      }
      
      setDisplayValue(formatted);
      setValue(input);
      
      // Call onChange with E.164 format
      const e164 = input.length === 9 ? `+251${input}` : '';
      onPhoneChange?.(e164);
      
      // Update the actual input value for form submission
      if (props.onChange) {
        props.onChange(e);
      }
    };
    
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Validate on blur
      if (value && value.length !== 9) {
        // Validation will be handled by form
      }
      props.onBlur?.(e);
    };
    
    return (
      <div className="w-full">
        <label htmlFor={props.id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">
            {countryCode}
          </span>
          <input
            ref={ref}
            id={props.id}
            type="tel"
            value={displayValue}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={disabled}
            placeholder={placeholder}
            className={cn(
              'w-full pl-14 pr-4 py-2.5 border rounded-lg bg-white dark:bg-gray-800',
              'text-gray-900 dark:text-gray-100 placeholder-gray-400',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-red-500 focus:ring-red-500',
              !error && 'border-gray-300 dark:border-gray-600',
              className
            )}
            autoComplete="tel"
            inputMode="numeric"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${props.id}-error` : undefined}
            {...props}
          />
        </div>
        {error && (
          <p id={`${props.id}-error`} className="mt-1.5 text-sm text-red-500" role="alert">
            {error}
          </p>
        )}
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          Format: 09XX XXX XXXX or +251 9XX XXX XXXX
        </p>
      </div>
    );
  }
);

PhoneInput.displayName = 'PhoneInput';