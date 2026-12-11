import { describe, it, expect } from 'vitest';
import {
  normalizePhone,
  formatPhoneDisplay,
  formatPhoneForLink,
  isValidEthiopianPhone,
  getPhonePrefix,
  maskPhone,
} from './phone';

describe('normalizePhone', () => {
  // Valid formats
  it.each([
    ['0911223344', '+251911223344', '0911223344'],
    ['0711223344', '+251711223344', '0711223344'],
    ['911223344', '+251911223344', '0911223344'],
    ['711223344', '+251711223344', '0711223344'],
    ['+251911223344', '+251911223344', '0911223344'],
    ['+251711223344', '+251711223344', '0711223344'],
    ['00251911223344', '+251911223344', '0911223344'],
    ['00251711223344', '+251711223344', '0711223344'],
    ['09 11 22 33 44', '+251911223344', '0911223344'],
    ['+251 911 223 344', '+251911223344', '0911223344'],
  ])('normalizes %s to %s', (input, expectedE164, expectedNational) => {
    const result = normalizePhone(input);
    expect(result.valid).toBe(true);
    expect(result.e164).toBe(expectedE164);
    expect(result.national).toBe(expectedNational);
  });

  // Invalid formats
  it.each([
    ['', 'Phone number is required'],
    ['123', 'Invalid phone number format'],
    ['0811223344', 'Invalid phone prefix'],
    ['091122334', 'Invalid phone number length'],
    ['09112233444', 'Invalid phone number format'],
    ['+251811223344', 'Invalid phone prefix'],
    ['+25191122334', 'Invalid phone number length'],
    ['abc', 'Invalid phone number format'],
  ])('rejects %s', (input, expectedError) => {
    const result = normalizePhone(input);
    expect(result.valid).toBe(false);
    expect(result.error).toContain(expectedError);
  });
});

describe('formatPhoneDisplay', () => {
  it('formats E.164 to readable format', () => {
    expect(formatPhoneDisplay('+251911223344')).toBe('0911 223 344');
    expect(formatPhoneDisplay('+251711223344')).toBe('0711 223 344');
  });

  it('returns original if not valid E.164', () => {
    expect(formatPhoneDisplay('invalid')).toBe('invalid');
  });
});

describe('formatPhoneForLink', () => {
  it('strips + for WhatsApp/Telegram links', () => {
    expect(formatPhoneForLink('+251911223344')).toBe('251911223344');
  });
});

describe('isValidEthiopianPhone', () => {
  it('returns true for valid numbers', () => {
    expect(isValidEthiopianPhone('0911223344')).toBe(true);
    expect(isValidEthiopianPhone('+251911223344')).toBe(true);
  });

  it('returns false for invalid numbers', () => {
    expect(isValidEthiopianPhone('0811223344')).toBe(false);
    expect(isValidEthiopianPhone('123')).toBe(false);
  });
});

describe('getPhonePrefix', () => {
  it('returns 9 for 09 numbers', () => {
    expect(getPhonePrefix('+251911223344')).toBe('9');
  });

  it('returns 7 for 07 numbers', () => {
    expect(getPhonePrefix('+251711223344')).toBe('7');
  });

  it('returns null for invalid', () => {
    expect(getPhonePrefix('+251811223344')).toBe(null);
    expect(getPhonePrefix('invalid')).toBe(null);
  });
});

describe('maskPhone', () => {
  it('masks phone for admin display', () => {
    expect(maskPhone('+251911223344')).toBe('+251911****344');
    expect(maskPhone('+251711223344')).toBe('+251711****344');
  });

  it('returns *** for invalid', () => {
    expect(maskPhone('invalid')).toBe('***');
  });
});