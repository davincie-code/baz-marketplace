/**
 * Ethiopian Phone Number Normalization
 * Supports: 09XXXXXXXX, 07XXXXXXXX, 9XXXXXXXX, 7XXXXXXXX, +2519..., +2517...
 * Normalizes to E.164: +2519XXXXXXXX or +2517XXXXXXXX
 */
export const ETHIOPIA_COUNTRY_CODE = '251';
export const VALID_PREFIXES = ['9', '7'] as const;
export type ValidPrefix = (typeof VALID_PREFIXES)[number];

export interface PhoneParseResult {
  valid: boolean;
  e164?: string;
  national?: string; // 09XXXXXXXX or 07XXXXXXXX
  error?: string;
}

/**
 * Parse and normalize an Ethiopian phone number to E.164 format
 */
export function normalizePhone(input: string): PhoneParseResult {
  if (!input || typeof input !== 'string') {
    return { valid: false, error: 'Phone number is required' };
  }

  // Remove all non-digit characters except leading +
  const cleaned = input.replace(/[^\d+]/g, '');

  // Handle +251 prefix
  if (cleaned.startsWith('+251')) {
    const national = cleaned.slice(4); // Remove +251
    if (national.length !== 9) {
      return { valid: false, error: 'Invalid phone number length' };
    }
    const prefix = national[0] as ValidPrefix;
    if (!VALID_PREFIXES.includes(prefix)) {
      return { valid: false, error: 'Invalid phone prefix. Must start with 9 or 7' };
    }
    return { valid: true, e164: `+251${national}`, national: `0${national}` };
  }

  // Handle 00 251 prefix (international dialing)
  if (cleaned.startsWith('00251')) {
    const national = cleaned.slice(5);
    if (national.length !== 9) {
      return { valid: false, error: 'Invalid phone number length' };
    }
    const prefix = national[0] as ValidPrefix;
    if (!VALID_PREFIXES.includes(prefix)) {
      return { valid: false, error: 'Invalid phone prefix. Must start with 9 or 7' };
    }
    return { valid: true, e164: `+251${national}`, national: `0${national}` };
  }

  // Handle 09... or 07... (national format with leading 0) - must be 10 digits
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    const national = cleaned.slice(1); // Remove leading 0
    const prefix = national[0] as ValidPrefix;
    if (!VALID_PREFIXES.includes(prefix)) {
      return { valid: false, error: 'Invalid phone prefix. Must start with 9 or 7' };
    }
    return { valid: true, e164: `+251${national}`, national: cleaned };
  }

  // Handle 09... or 07... with wrong length (e.g., 091122334 - 9 digits with leading 0)
  if (cleaned.startsWith('0') && cleaned.length === 9) {
    return { valid: false, error: 'Invalid phone number length. Use 09XXXXXXXX or 07XXXXXXXX' };
  }

  // Handle 9... or 7... (national format without leading 0) - must be 9 digits
  if (cleaned.length === 9) {
    const prefix = cleaned[0] as ValidPrefix;
    if (!VALID_PREFIXES.includes(prefix)) {
      return { valid: false, error: 'Invalid phone prefix. Must start with 9 or 7' };
    }
    return { valid: true, e164: `+251${cleaned}`, national: `0${cleaned}` };
  }

  return { valid: false, error: 'Invalid phone number format. Use 09XXXXXXXX, 07XXXXXXXX, or +2519XXXXXXXX' };
}

/**
 * Format E.164 number for display (09XX XXX XXX)
 */
export function formatPhoneDisplay(e164: string): string {
  if (!e164.startsWith('+251')) return e164;
  const national = e164.slice(4); // 9XXXXXXXX or 7XXXXXXXX
  if (national.length !== 9) return e164;
  // Format: 09XX XXX XXX
  return `0${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
}

/**
 * Format for WhatsApp/Telegram links (strip +)
 */
export function formatPhoneForLink(e164: string): string {
  return e164.startsWith('+') ? e164.slice(1) : e164;
}

/**
 * Validate if a string is a valid Ethiopian phone number
 */
export function isValidEthiopianPhone(input: string): boolean {
  return normalizePhone(input).valid;
}

/**
 * Extract prefix (9 or 7) from E.164
 */
export function getPhonePrefix(e164: string): ValidPrefix | null {
  if (!e164.startsWith('+251')) return null;
  const national = e164.slice(4);
  if (national.length !== 9) return null;
  const prefix = national[0];
  return VALID_PREFIXES.includes(prefix as ValidPrefix) ? (prefix as ValidPrefix) : null;
}

/**
 * Generate a masked version for display in admin/logs
 * e.g., +251911****344
 */
export function maskPhone(e164: string): string {
  if (!e164.startsWith('+251')) return '***';
  const national = e164.slice(4);
  if (national.length !== 9) return '+251***';
  return `+251${national.slice(0, 3)}****${national.slice(6)}`;
}