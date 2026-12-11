/**
 * Listings Router - CRUD, Search, Favorites, Reports
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import {
  createListingSchema,
  updateListingSchema,
  listingQuerySchema,
  favoriteActionSchema,
  createReportSchema,
  presignUploadSchema,
  categorySlugSchema,
  areaSlugSchema,
} from '@baz/shared';
import { requireAuth, optionalAuth, requireTrustTier } from '../../middleware/auth';
import { AppError } from '../../middleware/errorHandler';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const router: Router = Router();

// S3/MinIO client for presigned URLs
const s3Client = new S3Client({
  region: process.env.S3_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || 'minioadmin',
    secretAccessKey: process.env.S3_SECRET_KEY || 'minioadmin',
  },
  forcePathStyle: true, // Required for MinIO
});

const BUCKET_NAME = process.env.S3_BUCKET || 'baz-media';
const PRESIGN_EXPIRY = 300; // 5 minutes

// Helper to generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .substring(0, 80) + '-' + Date.now().toString(36);
}

/**
 * POST /v1/listings
 * Create a new listing (requires PHONE_VERIFIED trust tier)
 */
router.post('/', requireAuth, requireTrustTier('PHONE_VERIFIED'), async (req: Request, res: Response) => {
  try {
    const input = createListingSchema.parse(req.body);
    const userId = req.user!.id;

    // Verify category and area exist - get their IDs
    const [category, area] = await Promise.all([
      prisma.category.findUnique({ where: { slug: input.categorySlug } }),
      prisma.area.findUnique({ where: { slug: input.areaSlug } }),
    ]);

    if (!category) {
      throw new AppError(400, 'Invalid category', 'INVALID_CATEGORY');
    }
    if (!area) {
      throw new AppError(400, 'Invalid area', 'INVALID_AREA');
    }

    // Create listing
    const listing = await prisma.listing.create({
      data: {
        slug: generateSlug(input.title),
        userId,
        categoryId: category.id,
        areaId: area.id,
        title: input.title,
        description: input.description,
        priceEtb: input.priceEtb,
        pricePeriod: input.pricePeriod,
        negotiable: input.negotiable,
        condition: input.condition,
        contactPref: input.contactPref,
        landmark: input.landmark,
        status: 'ACTIVE',
        viewCount: 0,
        publishedAt: new Date(),
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, phone: true, trustTier: true, createdAt: true },
        },
        images: { orderBy: { sortOrder: 'asc' } },
        category: true,
        area: true,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'CREATE_LISTING',
        entity: 'Listing',
        entityId: listing.id,
        meta: { categorySlug: input.categorySlug, areaSlug: input.areaSlug },
      },
    });

    res.status(201).json({ success: true, listing });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message, code: error.code });
    }
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Failed to create listing', code: 'CREATE_LISTING_FAILED' });
  }
});

/**
 * GET /v1/listings
 * Search and filter listings with cursor pagination
 */
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const query = listingQuerySchema.parse(req.query);

    const where: any = {
      status: 'ACTIVE',
    };

    // Text search
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    // Category filter
    if (query.cat) {
      const cat = await prisma.category.findUnique({ where: { slug: query.cat } });
      if (cat) where.categoryId = cat.id;
    }

    // Area filter (include neighbourhoods if sub-city selected)
    if (query.area) {
      const area = await prisma.area.findUnique({ where: { slug: query.area } });
      if (area?.kind === 'SUBCITY') {
        const children = await prisma.area.findMany({
          where: { parentId: area.id },
          select: { id: true },
        });
        where.areaId = { in: [area.id, ...children.map(c => c.id)] };
      } else if (area) {
        where.areaId = area.id;
      }
    }

    // Price range
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.priceEtb = {};
      if (query.minPrice !== undefined) where.priceEtb.gte = query.minPrice;
      if (query.maxPrice !== undefined) where.priceEtb.lte = query.maxPrice;
    }

    // Condition filter
    if (query.condition) {
      where.condition = query.condition;
    }

    // Sorting
    const orderBy: any = {};
    switch (query.sort) {
      case 'old':
        orderBy.createdAt = 'asc';
        break;
      case 'price_asc':
        orderBy.priceEtb = 'asc';
        break;
      case 'price_desc':
        orderBy.priceEtb = 'desc';
        break;
      case 'new':
      default:
        orderBy.createdAt = 'desc';
        break;
    }

    // Cursor pagination
    const take = query.limit + 1; // Fetch one extra to check if there's more
    const cursor = query.cursor ? { id: query.cursor } : undefined;

    const listings = await prisma.listing.findMany({
      where,
      take,
      cursor,
      orderBy,
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, phone: true, trustTier: true },
        },
        images: {
          where: { sortOrder: 0 },
          take: 1,
          orderBy: { sortOrder: 'asc' },
        },
        category: true,
        area: true,
        _count: { select: { favorites: true } },
      },
    });

    let nextCursor: string | undefined;
    if (listings.length > query.limit) {
      const next = listings.pop();
      nextCursor = next!.id;
    }

    // Add isFavorited for authenticated users
    let favoriteIds: Set<string> = new Set();
    if (req.user) {
      const favorites = await prisma.favorite.findMany({
        where: {
          userId: req.user.id,
          listingId: { in: listings.map(l => l.id) },
        },
        select: { listingId: true },
      });
      favoriteIds = new Set(favorites.map(f => f.listingId));
    }

    const formattedListings = listings.map(l => ({
      ...l,
      isFavorited: favoriteIds.has(l.id),
      primaryImage: l.images[0] || null,
      images: undefined,
    }));

    res.json({
      success: true,
      listings: formattedListings,
      nextCursor,
      hasMore: !!nextCursor,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('List listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings', code: 'LIST_LISTINGS_FAILED' });
  }
});

/**
 * GET /v1/listings/:id
 * Get listing details with view count increment
 */
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, phone: true, trustTier: true, createdAt: true, locale: true },
        },
        images: { orderBy: { sortOrder: 'asc' } },
        category: true,
        area: true,
        _count: { select: { favorites: true, reports: true } },
      },
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    // Increment view count (async, don't wait)
    prisma.listing.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    }).catch(console.error);

    // Check if favorited by current user
    let isFavorited = false;
    if (req.user) {
      const fav = await prisma.favorite.findUnique({
        where: { userId_listingId: { userId: req.user.id, listingId: id } },
      });
      isFavorited = !!fav;
    }

    // Check if current user is owner
    const isOwner = req.user?.id === listing.userId;

    res.json({
      success: true,
      listing: {
        ...listing,
        isFavorited,
        isOwner,
        canContact: req.user && !isOwner, // Can contact if logged in and not owner
      },
    });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Failed to fetch listing', code: 'GET_LISTING_FAILED' });
  }
});

/**
 * PATCH /v1/listings/:id
 * Update listing (owner only)
 */
router.patch('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = updateListingSchema.parse(req.body);

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized to edit this listing', code: 'FORBIDDEN' });
    }

    // Prepare update data
    const updateData: any = { ...input };

    // Verify category/area if provided
    if (input.categorySlug) {
      const cat = await prisma.category.findUnique({ where: { slug: input.categorySlug } });
      if (!cat) throw new AppError(400, 'Invalid category', 'INVALID_CATEGORY');
      updateData.categoryId = cat.id;
      delete updateData.categorySlug;
    }
    if (input.areaSlug) {
      const area = await prisma.area.findUnique({ where: { slug: input.areaSlug } });
      if (!area) throw new AppError(400, 'Invalid area', 'INVALID_AREA');
      updateData.areaId = area.id;
      delete updateData.areaSlug;
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, phone: true, trustTier: true } },
        images: { orderBy: { sortOrder: 'asc' } },
        category: true,
        area: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'UPDATE_LISTING',
        entity: 'Listing',
        entityId: id,
        meta: { changes: Object.keys(input) },
      },
    });

    res.json({ success: true, listing: updated });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message, code: error.code });
    }
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Failed to update listing', code: 'UPDATE_LISTING_FAILED' });
  }
});

/**
 * DELETE /v1/listings/:id
 * Delete/soft-remove listing (owner or admin)
 */
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized to delete this listing', code: 'FORBIDDEN' });
    }

    // Soft delete - mark as REMOVED
    await prisma.listing.update({
      where: { id },
      data: { status: 'REMOVED' },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'DELETE_LISTING',
        entity: 'Listing',
        entityId: id,
        meta: {},
      },
    });

    res.json({ success: true, message: 'Listing removed' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Failed to delete listing', code: 'DELETE_LISTING_FAILED' });
  }
});

/**
 * POST /v1/listings/:id/images/presign
 * Get presigned URLs for image upload
 */
router.post('/:id/images/presign', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { files } = z.object({
      files: z.array(presignUploadSchema).min(1).max(8),
    }).parse(req.body);

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized', code: 'FORBIDDEN' });
    }

    // Check current image count
    const currentCount = await prisma.listingImage.count({ where: { listingId: id } });
    const remaining = 8 - currentCount;
    if (remaining <= 0) {
      return res.status(400).json({ error: 'Maximum 8 images allowed', code: 'MAX_IMAGES_REACHED' });
    }

    const uploadUrls = [];
    const allowedFiles = files.slice(0, remaining);

    for (let i = 0; i < allowedFiles.length; i++) {
      const file = allowedFiles[i];
      const ext = file.contentType.split('/')[1];
      const key = `listings/${id}/${Date.now()}-${i}.${ext}`;

      const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: file.contentType,
        ContentLength: file.size,
        ChecksumSHA256: file.checksum,
      });

      const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: PRESIGN_EXPIRY });
      uploadUrls.push({ key, uploadUrl, contentType: file.contentType });
    }

    res.json({ success: true, uploadUrls });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Presign upload error:', error);
    res.status(500).json({ error: 'Failed to generate upload URLs', code: 'PRESIGN_FAILED' });
  }
});

/**
 * POST /v1/listings/:id/images/confirm
 * Confirm uploaded images and create ListingImage records
 */
router.post('/:id/images/confirm', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { images } = z.object({
      images: z.array(z.object({
        key: z.string(),
        width: z.number().int().optional(),
        height: z.number().int().optional(),
      })).min(1).max(8),
    }).parse(req.body);

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized', code: 'FORBIDDEN' });
    }

    const currentCount = await prisma.listingImage.count({ where: { listingId: id } });
    const remaining = 8 - currentCount;
    if (remaining <= 0) {
      return res.status(400).json({ error: 'Maximum 8 images allowed', code: 'MAX_IMAGES_REACHED' });
    }

    const allowedImages = images.slice(0, remaining);

    // Create image records
    const createdImages = await prisma.$transaction(
      allowedImages.map((img, index) =>
        prisma.listingImage.create({
          data: {
            listingId: id,
            key: img.key,
            width: img.width,
            height: img.height,
            sortOrder: currentCount + index,
          },
        })
      )
    );

    res.json({ success: true, images: createdImages });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Confirm images error:', error);
    res.status(500).json({ error: 'Failed to confirm images', code: 'CONFIRM_IMAGES_FAILED' });
  }
});

/**
 * DELETE /v1/listings/:id/images/:imageId
 * Delete an image from listing
 */
router.delete('/:id/images/:imageId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id, imageId } = req.params;

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized', code: 'FORBIDDEN' });
    }

    const image = await prisma.listingImage.findUnique({ where: { id: imageId } });
    if (!image || image.listingId !== id) {
      return res.status(404).json({ error: 'Image not found', code: 'NOT_FOUND' });
    }

    // Delete from S3
    try {
      await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: image.key }));
    } catch (s3Error) {
      console.warn('S3 delete failed:', s3Error);
    }

    // Delete from DB
    await prisma.listingImage.delete({ where: { id: imageId } });

    // Reorder remaining images
    const remaining = await prisma.listingImage.findMany({
      where: { listingId: id },
      orderBy: { sortOrder: 'asc' },
    });
    await prisma.$transaction(
      remaining.map((img, index) =>
        prisma.listingImage.update({
          where: { id: img.id },
          data: { sortOrder: index },
        })
      )
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: 'Failed to delete image', code: 'DELETE_IMAGE_FAILED' });
  }
});

/**
 * POST /v1/listings/:id/favorite
 * Toggle favorite
 */
router.post('/:id/favorite', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId, listingId: id } },
    });

    let isFavorited: boolean;
    if (existing) {
      await prisma.favorite.delete({ where: { userId_listingId: { userId, listingId: id } } });
      isFavorited = false;
    } else {
      await prisma.favorite.create({ data: { userId, listingId: id } });
      isFavorited = true;
    }

    res.json({ success: true, isFavorited });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Failed to toggle favorite', code: 'TOGGLE_FAVORITE_FAILED' });
  }
});

/**
 * GET /v1/users/me/favorites
 * Get current user's favorites
 */
router.get('/me/favorites', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { cursor, limit = 24 } = z.object({
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(50).default(24),
    }).parse(req.query);

    const take = limit + 1;
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      take,
      cursor: cursor ? { userId_listingId: { userId, listingId: cursor } } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        listing: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true, phone: true, trustTier: true } },
            images: { where: { sortOrder: 0 }, take: 1, orderBy: { sortOrder: 'asc' } },
            category: true,
            area: true,
            _count: { select: { favorites: true } },
          },
        },
      },
    });

    let nextCursor: string | undefined;
    if (favorites.length > limit) {
      const next = favorites.pop();
      nextCursor = next!.listingId;
    }

    const listings = favorites.map(f => ({
      ...f.listing,
      isFavorited: true,
      primaryImage: f.listing.images[0] || null,
      images: undefined,
      favoritedAt: f.createdAt,
    }));

    res.json({ success: true, listings, nextCursor, hasMore: !!nextCursor });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Failed to fetch favorites', code: 'GET_FAVORITES_FAILED' });
  }
});

/**
 * POST /v1/listings/:id/report
 * Report a listing
 */
router.post('/:id/report', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = createReportSchema.parse(req.body);
    const userId = req.user!.id;

    if (!id || !id.match(/^c[a-z0-9]{24}$/)) {
      return res.status(400).json({ error: 'Invalid listing ID', code: 'INVALID_ID' });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'NOT_FOUND' });
    }

    if (listing.userId === userId) {
      return res.status(400).json({ error: 'Cannot report your own listing', code: 'SELF_REPORT' });
    }

    // Check for existing report from this user
    const existing = await prisma.report.findFirst({
      where: { listingId: id, reporterId: userId, status: { in: ['PENDING', 'REVIEWED'] } },
    });

    if (existing) {
      return res.status(400).json({ error: 'You have already reported this listing', code: 'ALREADY_REPORTED' });
    }

    const report = await prisma.report.create({
      data: {
        listingId: id,
        reporterId: userId,
        reason: input.reason,
        note: input.note,
        status: 'PENDING',
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'REPORT_LISTING',
        entity: 'Report',
        entityId: report.id,
        meta: { listingId: id, reason: input.reason },
      },
    });

    res.status(201).json({ success: true, report });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report', code: 'CREATE_REPORT_FAILED' });
  }
});

/**
 * GET /v1/users/me/listings
 * Get current user's listings
 */
router.get('/me/listings', requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { status, cursor, limit = 24 } = z.object({
      status: z.enum(['DRAFT', 'PENDING', 'ACTIVE', 'SOLD', 'EXPIRED', 'REMOVED']).optional(),
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(50).default(24),
    }).parse(req.query);

    const where: any = { userId };
    if (status) where.status = status;

    const take = limit + 1;
    const listings = await prisma.listing.findMany({
      where,
      take,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        images: { where: { sortOrder: 0 }, take: 1, orderBy: { sortOrder: 'asc' } },
        category: true,
        area: true,
        _count: { select: { favorites: true, reports: true } },
      },
    });

    let nextCursor: string | undefined;
    if (listings.length > limit) {
      const next = listings.pop();
      nextCursor = next!.id;
    }

    const formatted = listings.map(l => ({
      ...l,
      primaryImage: l.images[0] || null,
      images: undefined,
    }));

    res.json({ success: true, listings: formatted, nextCursor, hasMore: !!nextCursor });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Get my listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings', code: 'GET_MY_LISTINGS_FAILED' });
  }
});

export default router;