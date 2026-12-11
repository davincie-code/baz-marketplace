/**
 * Admin Router - Moderation, User Management, Analytics
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { requireAuth, requireRole } from '../../middleware/auth';
import { adminUserActionSchema, adminListingActionSchema } from '@baz/shared';
import { AppError } from '../../middleware/errorHandler';

const router: Router = Router();

// All admin routes require ADMIN role
router.use(requireAuth, requireRole('ADMIN'));

/**
 * GET /v1/admin/stats
 * Get platform statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalListings,
      activeListings,
      pendingReports,
      totalReports,
      totalFavorites,
      usersByTrustTier,
      listingsByStatus,
      listingsByCategory,
      recentSignups,
      recentListings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.listing.count(),
      prisma.listing.count({ where: { status: 'ACTIVE' } }),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.report.count(),
      prisma.favorite.count(),
      prisma.user.groupBy({ by: ['trustTier'], _count: true }),
      prisma.listing.groupBy({ by: ['status'], _count: true }),
      prisma.listing.groupBy({ by: ['categoryId'], _count: true }),
      prisma.user.count({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      }),
      prisma.listing.count({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      }),
    ]);

    const categories = await prisma.category.findMany({
      select: { id: true, slug: true, nameEn: true, nameAm: true },
    });

    const categoryStats = listingsByCategory.map(l => {
      const cat = categories.find(c => c.id === l.categoryId);
      return { category: cat || { id: l.categoryId, slug: l.categoryId, nameEn: l.categoryId, nameAm: l.categoryId }, count: l._count };
    });

    res.json({
      success: true,
      stats: {
        users: { total: totalUsers, recentSignups, byTrustTier: usersByTrustTier },
        listings: { total: totalListings, active: activeListings, recent: recentListings, byStatus: listingsByStatus, byCategory: categoryStats },
        reports: { total: totalReports, pending: pendingReports },
        favorites: { total: totalFavorites },
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats', code: 'STATS_FAILED' });
  }
});

/**
 * GET /v1/admin/users
 * List users with pagination and filters
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const { q, role, trustTier, status, cursor, limit = 50 } = z.object({
      q: z.string().optional(),
      role: z.enum(['USER', 'ADMIN']).optional(),
      trustTier: z.enum(['NONE', 'PHONE_VERIFIED', 'ACTIVE_SELLER', 'ID_VERIFIED']).optional(),
      status: z.enum(['all', 'active', 'suspended', 'banned']).optional(),
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    }).parse(req.query);

    const where: any = {};
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
        { id: { contains: q } },
      ];
    }
    if (role) where.role = role;
    if (trustTier) where.trustTier = trustTier;
    // Note: User model doesn't have suspendedAt/bannedAt in current schema
    // This would need schema migration to add those fields

    const take = limit + 1;
    const users = await prisma.user.findMany({
      where,
      take,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        phone: true,
        locale: true,
        role: true,
        trustTier: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { listings: true, favorites: true, reports: true } },
      },
    });

    let nextCursor: string | undefined;
    if (users.length > limit) {
      const next = users.pop();
      nextCursor = next!.id;
    }

    res.json({ success: true, users, nextCursor, hasMore: !!nextCursor });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin users error:', error);
    res.status(500).json({ error: 'Failed to fetch users', code: 'USERS_FAILED' });
  }
});

/**
 * POST /v1/admin/users/action
 * Perform admin action on user (suspend, ban, unsuspend, verify ID)
 */
router.post('/users/action', async (req: Request, res: Response) => {
  try {
    const input = adminUserActionSchema.parse(req.body);

    const targetUser = await prisma.user.findUnique({ where: { id: input.userId } });
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
    }

    if (targetUser.id === req.user!.id) {
      return res.status(400).json({ error: 'Cannot perform action on yourself', code: 'SELF_ACTION' });
    }

    let updateData: any = {};
    switch (input.action) {
      case 'VERIFY_ID':
        updateData.trustTier = 'ID_VERIFIED';
        break;
      // SUSPEND/BAN/UNSUSPEND would need schema migration to add suspendedAt/bannedAt fields
      default:
        return res.status(400).json({ error: 'Action not yet supported (requires schema migration)', code: 'ACTION_NOT_SUPPORTED' });
    }

    await prisma.user.update({
      where: { id: input.userId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: `ADMIN_${input.action}_USER`,
        entity: 'User',
        entityId: input.userId,
        meta: { reason: input.reason, targetPhone: targetUser.phone },
      },
    });

    res.json({ success: true, message: `User ${input.action.toLowerCase()}ed` });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin user action error:', error);
    res.status(500).json({ error: 'Failed to perform action', code: 'USER_ACTION_FAILED' });
  }
});

/**
 * GET /v1/admin/listings
 * List all listings with filters (including non-active)
 */
router.get('/listings', async (req: Request, res: Response) => {
  try {
    const { q, status, category, area, userId, cursor, limit = 50 } = z.object({
      q: z.string().optional(),
      status: z.enum(['DRAFT', 'PENDING', 'ACTIVE', 'SOLD', 'EXPIRED', 'REMOVED']).optional(),
      category: z.string().optional(),
      area: z.string().optional(),
      userId: z.string().optional(),
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    }).parse(req.query);

    const where: any = {};
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (status) where.status = status;
    if (category) {
      const cat = await prisma.category.findUnique({ where: { slug: category } });
      if (cat) where.categoryId = cat.id;
    }
    if (area) {
      const areaRecord = await prisma.area.findUnique({ where: { slug: area } });
      if (areaRecord) where.areaId = areaRecord.id;
    }
    if (userId) where.userId = userId;

    const take = limit + 1;
    const listings = await prisma.listing.findMany({
      where,
      take,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, phone: true, trustTier: true } },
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
    console.error('Admin listings error:', error);
    res.status(500).json({ error: 'Failed to fetch listings', code: 'ADMIN_LISTINGS_FAILED' });
  }
});

/**
 * POST /v1/admin/listings/action
 * Perform admin action on listing (remove, restore, feature, unfeature)
 */
router.post('/listings/action', async (req: Request, res: Response) => {
  try {
    const input = adminListingActionSchema.parse(req.body);

    const listing = await prisma.listing.findUnique({ where: { id: input.listingId } });
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found', code: 'LISTING_NOT_FOUND' });
    }

    let updateData: any = {};
    switch (input.action) {
      case 'REMOVE':
        updateData.status = 'REMOVED';
        break;
      case 'RESTORE':
        updateData.status = 'ACTIVE';
        break;
      case 'FEATURE':
        updateData.featuredAt = new Date();
        break;
      case 'UNFEATURE':
        updateData.featuredAt = null;
        break;
    }

    await prisma.listing.update({
      where: { id: input.listingId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: `ADMIN_${input.action}_LISTING`,
        entity: 'Listing',
        entityId: input.listingId,
        meta: { reason: input.reason, listingTitle: listing.title },
      },
    });

    res.json({ success: true, message: `Listing ${input.action.toLowerCase()}ed` });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin listing action error:', error);
    res.status(500).json({ error: 'Failed to perform action', code: 'LISTING_ACTION_FAILED' });
  }
});

/**
 * GET /v1/admin/reports
 * List reports with filters
 */
router.get('/reports', async (req: Request, res: Response) => {
  try {
    const { status, reason, listingId, reporterId, cursor, limit = 50 } = z.object({
      status: z.enum(['PENDING', 'REVIEWED', 'DISMISSED', 'ACTION_TAKEN']).optional(),
      reason: z.enum(['SPAM', 'SCAM', 'INAPPROPRIATE', 'WRONG_CATEGORY', 'MISLEADING', 'SOLD', 'OTHER']).optional(),
      listingId: z.string().optional(),
      reporterId: z.string().optional(),
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    }).parse(req.query);

    const where: any = {};
    if (status) where.status = status;
    if (reason) where.reason = reason;
    if (listingId) where.listingId = listingId;
    if (reporterId) where.reporterId = reporterId;

    const take = limit + 1;
    const reports = await prisma.report.findMany({
      where,
      take,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        listing: {
          select: { id: true, title: true, userId: true, status: true, user: { select: { name: true, phone: true } } },
        },
        reporter: { select: { id: true, name: true, phone: true } },
        handler: { select: { id: true, name: true } },
      },
    });

    let nextCursor: string | undefined;
    if (reports.length > limit) {
      const next = reports.pop();
      nextCursor = next!.id;
    }

    res.json({ success: true, reports, nextCursor, hasMore: !!nextCursor });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports', code: 'REPORTS_FAILED' });
  }
});

/**
 * PATCH /v1/admin/reports/:id
 * Update report status
 */
router.patch('/reports/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, note } = z.object({
      status: z.enum(['REVIEWED', 'DISMISSED', 'ACTION_TAKEN']),
      note: z.string().max(500).optional(),
    }).parse(req.body);

    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      return res.status(404).json({ error: 'Report not found', code: 'REPORT_NOT_FOUND' });
    }

    const updated = await prisma.report.update({
      where: { id },
      data: {
        status,
        handledBy: req.user!.id,
        handledAt: new Date(),
      },
      include: {
        listing: { select: { id: true, title: true } },
        reporter: { select: { id: true, name: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'ADMIN_RESOLVE_REPORT',
        entity: 'Report',
        entityId: id,
        meta: { status, note, listingTitle: updated.listing?.title },
      },
    });

    // If ACTION_TAKEN on listing, could trigger listing removal
    if (status === 'ACTION_TAKEN') {
      await prisma.listing.update({
        where: { id: report.listingId },
        data: { status: 'REMOVED' },
      });
    }

    res.json({ success: true, report: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin report update error:', error);
    res.status(500).json({ error: 'Failed to update report', code: 'REPORT_UPDATE_FAILED' });
  }
});

/**
 * GET /v1/admin/audit-logs
 * Get audit logs
 */
router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const { action, entity, actorId, cursor, limit = 100 } = z.object({
      action: z.string().optional(),
      entity: z.string().optional(),
      actorId: z.string().optional(),
      cursor: z.string().optional(),
      limit: z.coerce.number().int().min(1).max(200).default(100),
    }).parse(req.query);

    const where: any = {};
    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (actorId) where.actorId = actorId;

    const take = limit + 1;
    const logs = await prisma.auditLog.findMany({
      where,
      take,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, name: true, phone: true } },
      },
    });

    let nextCursor: string | undefined;
    if (logs.length > limit) {
      const next = logs.pop();
      nextCursor = next!.id;
    }

    res.json({ success: true, logs, nextCursor, hasMore: !!nextCursor });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    console.error('Admin audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs', code: 'AUDIT_LOGS_FAILED' });
  }
});

export default router;