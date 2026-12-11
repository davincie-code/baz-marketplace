import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneForDisplay(phone: string): string {
  // Format +2519xxxxxxxx as 09 xx xxx xxx
  if (phone.startsWith('+251')) {
    const national = phone.slice(4); // Remove +251
    if (national.length === 9) {
      return `0${national.slice(0, 2)} ${national.slice(2, 5)} ${national.slice(5)}`;
    }
  }
  return phone;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}