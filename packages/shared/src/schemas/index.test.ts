import { describe, it, expect } from 'vitest';
import {
  requestOtpSchema,
  verifyOtpSchema,
  createListingSchema,
  listingQuerySchema,
  updateProfileSchema,
  phoneSchema,
  otpCodeSchema,
  categorySlugSchema,
  areaSlugSchema,
} from './index';

describe('Shared Schemas', () => {
  describe('phoneSchema', () => {
    it('accepts valid Ethiopian phone numbers', () => {
      const validPhones = [
        '0911223344',
        '0711223344',
        '911223344',
        '711223344',
        '+251911223344',
        '+251711223344',
        '00251911223344',
      ];

      validPhones.forEach(phone => {
        const result = phoneSchema.safeParse(phone);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data).toMatch(/^\+251[79]\d{8}$/);
        }
      });
    });

    it('rejects invalid phone numbers', () => {
      const invalidPhones = [
        '0811223344',  // invalid prefix
        '091122334',   // too short
        '1234567890',  // not Ethiopian
        'abc',         // not a number
        '',            // empty
      ];

      invalidPhones.forEach(phone => {
        const result = phoneSchema.safeParse(phone);
        expect(result.success).toBe(false);
      });
    });
  });

  describe('otpCodeSchema', () => {
    it('accepts 6-digit codes', () => {
      expect(otpCodeSchema.safeParse('123456').success).toBe(true);
      expect(otpCodeSchema.safeParse('000000').success).toBe(true);
    });

    it('rejects non-6-digit codes', () => {
      expect(otpCodeSchema.safeParse('12345').success).toBe(false);
      expect(otpCodeSchema.safeParse('1234567').success).toBe(false);
      expect(otpCodeSchema.safeParse('abcdef').success).toBe(false);
      expect(otpCodeSchema.safeParse('').success).toBe(false);
    });
  });

  describe('categorySlugSchema', () => {
    it('accepts valid category slugs', () => {
      const validSlugs = ['vehicles', 'property', 'electronics', 'phones', 'fashion', 'home', 'jobs', 'groceries', 'sports', 'livestock'];
      validSlugs.forEach(slug => {
        expect(categorySlugSchema.safeParse(slug).success).toBe(true);
      });
    });

    it('rejects invalid category slugs', () => {
      expect(categorySlugSchema.safeParse('invalid').success).toBe(false);
      expect(categorySlugSchema.safeParse('').success).toBe(false);
    });
  });

  describe('areaSlugSchema', () => {
    it('accepts valid area slugs (sub-cities and neighbourhoods)', () => {
      const validSlugs = ['bole', 'arada', 'merkato', 'piazza', 'megenagna', 'bole-atlas', 'yeka'];
      validSlugs.forEach(slug => {
        expect(areaSlugSchema.safeParse(slug).success).toBe(true);
      });
    });

    it('rejects invalid area slugs', () => {
      expect(areaSlugSchema.safeParse('shashemene').success).toBe(false);
      expect(areaSlugSchema.safeParse('invalid').success).toBe(false);
    });
  });

  describe('requestOtpSchema', () => {
    it('accepts valid phone and optional deviceId', () => {
      const result = requestOtpSchema.safeParse({
        phone: '0911223344',
        deviceId: 'device-123',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.phone).toBe('+251911223344');
        expect(result.data.deviceId).toBe('device-123');
      }
    });

    it('requires phone', () => {
      const result = requestOtpSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe('verifyOtpSchema', () => {
    it('accepts valid phone, code, and optional resume data', () => {
      const result = verifyOtpSchema.safeParse({
        phone: '+251911223344',
        code: '123456',
        name: 'Test User',
        resumeAction: 'POST_AD',
        resumeData: { categorySlug: 'vehicles' },
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid code', () => {
      const result = verifyOtpSchema.safeParse({
        phone: '+251911223344',
        code: '12345',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('createListingSchema', () => {
    const validListing = {
      categorySlug: 'vehicles',
      areaSlug: 'bole',
      title: 'Toyota Corolla 2018 - Excellent Condition',
      description: 'Well maintained Toyota Corolla 2018 model with full service history. No accidents, clean interior.',
      priceEtb: 450000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Near Bole Medhanealem Church',
      imageKeys: ['img1.jpg', 'img2.jpg'],
    };

    it('accepts valid listing data', () => {
      const result = createListingSchema.safeParse(validListing);
      expect(result.success).toBe(true);
    });

    it('rejects title too short', () => {
      const result = createListingSchema.safeParse({ ...validListing, title: 'Car' });
      expect(result.success).toBe(false);
    });

    it('rejects title too long', () => {
      const result = createListingSchema.safeParse({ ...validListing, title: 'a'.repeat(71) });
      expect(result.success).toBe(false);
    });

    it('rejects description too short', () => {
      const result = createListingSchema.safeParse({ ...validListing, description: 'Short' });
      expect(result.success).toBe(false);
    });

    it('rejects negative price', () => {
      const result = createListingSchema.safeParse({ ...validListing, priceEtb: -100 });
      expect(result.success).toBe(false);
    });

    it('rejects too many images', () => {
      const result = createListingSchema.safeParse({
        ...validListing,
        imageKeys: Array(9).fill('img.jpg'),
      });
      expect(result.success).toBe(false);
    });

    it('defaults pricePeriod to NONE', () => {
      const { pricePeriod, ...rest } = validListing;
      const result = createListingSchema.safeParse(rest);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.pricePeriod).toBe('NONE');
      }
    });

    it('defaults negotiable to false', () => {
      const { negotiable, ...rest } = validListing;
      const result = createListingSchema.safeParse(rest);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.negotiable).toBe(false);
      }
    });
  });

  describe('listingQuerySchema', () => {
    it('accepts valid query params', () => {
      const result = listingQuerySchema.safeParse({
        q: 'toyota',
        cat: 'vehicles',
        area: 'bole',
        minPrice: '100000',
        maxPrice: '500000',
        condition: 'USED',
        sort: 'price_asc',
        cursor: 'abc123',
        limit: '20',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.minPrice).toBe(100000);
        expect(result.data.maxPrice).toBe(500000);
        expect(result.data.limit).toBe(20);
      }
    });

    it('defaults sort to new and limit to 24', () => {
      const result = listingQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sort).toBe('new');
        expect(result.data.limit).toBe(24);
      }
    });

    it('rejects limit > 50', () => {
      const result = listingQuerySchema.safeParse({ limit: '100' });
      expect(result.success).toBe(false);
    });
  });

  describe('updateProfileSchema', () => {
    it('accepts partial profile updates', () => {
      const result = updateProfileSchema.safeParse({
        name: 'New Name',
        locale: 'am',
        notificationPrefs: { push: true, sms: false },
      });
      expect(result.success).toBe(true);
    });

    it('accepts empty object', () => {
      const result = updateProfileSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('rejects invalid locale', () => {
      const result = updateProfileSchema.safeParse({ locale: 'fr' });
      expect(result.success).toBe(false);
    });
  });
});