/**
 * Shared Zod Schemas
 * Used by both client (React Hook Form) and server (API validation)
 */
import { z } from 'zod';
import { CATEGORIES, type CategorySlug } from '../constants/categories';
import { AREAS, getAreaBySlug } from '../constants/areas';
import { normalizePhone } from '../utils/phone';

// Category slug enum
export const categorySlugSchema = z.enum(CATEGORIES.map(c => c.slug) as [CategorySlug, ...CategorySlug[]]);

// Area slug validation (dynamic - check against seeded areas)
export const areaSlugSchema = z.string().refine(
  slug => AREAS.some(a => a.slug === slug),
  { message: 'Invalid area' }
);

// Phone number schema with E.164 normalization
export const phoneSchema = z.string()
  .min(1, 'Phone number is required')
  .transform(val => normalizePhone(val))
  .refine(result => result.valid, result => ({ message: result.error || 'Invalid phone number' }))
  .transform(result => result.e164!);

// OTP code: exactly 6 digits
export const otpCodeSchema = z.string()
  .length(6, 'Code must be 6 digits')
  .regex(/^\d{6}$/, 'Code must be 6 digits');

// Listing status enum
export const listingStatusSchema = z.enum(['DRAFT', 'PENDING', 'ACTIVE', 'SOLD', 'EXPIRED', 'REMOVED']);

// Price period enum
export const pricePeriodSchema = z.enum(['NONE', 'DAY', 'MONTH']);

// Condition enum
export const conditionSchema = z.enum(['NEW', 'USED']);

// Contact preference enum
export const contactPrefSchema = z.enum(['CALL', 'WHATSAPP', 'TELEGRAM']);

// User role enum
export const userRoleSchema = z.enum(['USER', 'ADMIN']);

// Trust tier enum
export const trustTierSchema = z.enum(['NONE', 'PHONE_VERIFIED', 'ACTIVE_SELLER', 'ID_VERIFIED']);

// Report reason enum
export const reportReasonSchema = z.enum(['SPAM', 'SCAM', 'INAPPROPRIATE', 'WRONG_CATEGORY', 'MISLEADING', 'SOLD', 'OTHER']);

// Report status enum
export const reportStatusSchema = z.enum(['PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN']);

/**
 * Auth schemas
 */
export const requestOtpSchema = z.object({
  phone: phoneSchema,
  // Optional: device fingerprint for rate limiting
  deviceId: z.string().optional(),
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: otpCodeSchema,
  // Optional: name for new users
  name: z.string().min(1).max(50).optional(),
  // For resuming interrupted action
  resumeAction: z.enum(['POST_AD', 'CONTACT_SELLER', 'SAVE_LISTING', 'REPORT']).optional(),
  resumeData: z.record(z.unknown()).optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

/**
 * Listing schemas
 */
export const createListingSchema = z.object({
  categorySlug: categorySlugSchema,
  areaSlug: areaSlugSchema,
  title: z.string().min(5, 'Title must be at least 5 characters').max(70, 'Title cannot exceed 70 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000, 'Description cannot exceed 2000 characters'),
  priceEtb: z.number().int().min(0, 'Price must be 0 or more'),
  pricePeriod: pricePeriodSchema.default('NONE'),
  negotiable: z.boolean().default(false),
  condition: conditionSchema.default('USED'),
  contactPref: contactPrefSchema.default('CALL'),
  landmark: z.string().max(100).optional(),
  // Images are handled separately via presigned URLs
  imageKeys: z.array(z.string()).max(8, 'Maximum 8 photos').optional(),
});

export const updateListingSchema = createListingSchema.partial().extend({
  status: listingStatusSchema.optional(),
});

export const listingQuerySchema = z.object({
  q: z.string().optional(),
  cat: categorySlugSchema.optional(),
  area: areaSlugSchema.optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  condition: conditionSchema.optional(),
  sort: z.enum(['new', 'old', 'price_asc', 'price_desc']).default('new'),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

/**
 * User schemas
 */
export const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  locale: z.enum(['en', 'am']).optional(),
  avatarKey: z.string().optional(),
  notificationPrefs: z.object({
    push: z.boolean().optional(),
    sms: z.boolean().optional(),
    email: z.boolean().optional(),
    marketing: z.boolean().optional(),
  }).optional(),
});

/**
 * Favorites schema
 */
export const favoriteActionSchema = z.object({
  listingId: z.string().cuid(),
});

/**
 * Report schema
 */
export const createReportSchema = z.object({
  listingId: z.string().cuid(),
  reason: reportReasonSchema,
  note: z.string().max(500).optional(),
});

/**
 * Admin schemas
 */
export const adminUserActionSchema = z.object({
  userId: z.string().cuid(),
  action: z.enum(['SUSPEND', 'BAN', 'UNSUSPEND', 'VERIFY_ID']),
  reason: z.string().max(200).optional(),
});

export const adminListingActionSchema = z.object({
  listingId: z.string().cuid(),
  action: z.enum(['REMOVE', 'RESTORE', 'FEATURE', 'UNFEATURE']),
  reason: z.string().max(200).optional(),
});

/**
 * Media schema
 */
export const presignUploadSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  size: z.number().int().max(10 * 1024 * 1024, 'File too large (max 10MB)'),
  checksum: z.string().optional(), // SHA256 for integrity
});

/**
 * Type exports
 */
export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingQueryInput = z.infer<typeof listingQuerySchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type PresignUploadInput = z.infer<typeof presignUploadSchema>;