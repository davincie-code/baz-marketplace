import { describe, it, expect } from 'vitest';
import { CATEGORIES, getCategoryBySlug, getCategoryName } from './categories';

describe('Categories', () => {
  it('has 10 categories', () => {
    expect(CATEGORIES).toHaveLength(10);
  });

  it('each category has required fields', () => {
    CATEGORIES.forEach(cat => {
      expect(cat.slug).toBeTruthy();
      expect(cat.nameEn).toBeTruthy();
      expect(cat.nameAm).toBeTruthy();
      expect(cat.icon).toBeTruthy();
      expect(typeof cat.sortOrder).toBe('number');
      expect(typeof cat.supportsRent).toBe('boolean');
    });
  });

  it('has correct slugs in order', () => {
    const slugs = CATEGORIES.map(c => c.slug);
    expect(slugs).toEqual([
      'vehicles',
      'property',
      'electronics',
      'phones',
      'fashion',
      'home',
      'jobs',
      'groceries',
      'sports',
      'livestock',
    ]);
  });

  it('getCategoryBySlug returns correct category', () => {
    const vehicles = getCategoryBySlug('vehicles');
    expect(vehicles).toBeDefined();
    expect(vehicles?.nameEn).toBe('Vehicles & Parts');
    expect(vehicles?.nameAm).toBe('ተሽከርካሪዎች እና ክፍሎች');
  });

  it('returns undefined for unknown slug', () => {
    expect(getCategoryBySlug('unknown')).toBeUndefined();
  });

  it('getCategoryName returns correct localization', () => {
    expect(getCategoryName('vehicles', 'en')).toBe('Vehicles & Parts');
    expect(getCategoryName('vehicles', 'am')).toBe('ተሽከርካሪዎች እና ክፍሎች');
    expect(getCategoryName('property', 'am')).toBe('ንብረት');
    expect(getCategoryName('unknown', 'en')).toBe('unknown');
  });
});