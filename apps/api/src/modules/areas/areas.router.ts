import { Router } from 'express';
import { prisma } from '../../lib/prisma';

const router: Router = Router();

/**
 * GET /v1/areas
 * Returns all active areas (sub-cities and neighbourhoods) with live listing counts
 * Query params:
 *   - kind: 'SUBCITY' | 'NEIGHBOURHOOD' | undefined (both)
 *   - parentSlug: filter neighbourhoods by parent sub-city
 */
router.get('/', async (req, res) => {
  try {
    const { kind, parentSlug } = req.query;
    
    const where: any = { isActive: true };
    
    if (kind && ['SUBCITY', 'NEIGHBOURHOOD'].includes(kind as string)) {
      where.kind = kind;
    }
    
    if (parentSlug) {
      const parent = await prisma.area.findUnique({ where: { slug: parentSlug as string } });
      if (parent) {
        where.parentId = parent.id;
      }
    }

    const areas = await prisma.area.findMany({
      where,
      orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }],
      include: {
        parent: true,
        _count: {
          select: {
            listings: {
              where: { status: 'ACTIVE' },
            },
          },
        },
      },
    });

    const response = areas.map(area => ({
      slug: area.slug,
      nameEn: area.nameEn,
      nameAm: area.nameAm,
      kind: area.kind,
      parentSlug: area.parent?.slug ?? null,
      parentNameEn: area.parent?.nameEn ?? null,
      parentNameAm: area.parent?.nameAm ?? null,
      count: area._count.listings,
    }));

    res.json(response);
  } catch (error) {
    console.error('Error fetching areas:', error);
    res.status(500).json({ error: 'Failed to fetch areas' });
  }
});

/**
 * GET /v1/areas/sub-cities
 * Returns only sub-cities with live listing counts
 */
router.get('/sub-cities', async (req, res) => {
  try {
    const subCities = await prisma.area.findMany({
      where: { kind: 'SUBCITY', isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            listings: {
              where: { status: 'ACTIVE' },
            },
          },
        },
      },
    });

    const response = subCities.map(area => ({
      slug: area.slug,
      nameEn: area.nameEn,
      nameAm: area.nameAm,
      count: area._count.listings,
      neighbourhoods: [], // Could be expanded if needed
    }));

    res.json(response);
  } catch (error) {
    console.error('Error fetching sub-cities:', error);
    res.status(500).json({ error: 'Failed to fetch sub-cities' });
  }
});

/**
 * GET /v1/areas/:slug
 * Returns a single area with live count and neighbourhoods (if sub-city)
 */
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const area = await prisma.area.findUnique({
      where: { slug, isActive: true },
      include: {
        parent: true,
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          include: {
            _count: {
              select: {
                listings: {
                  where: { status: 'ACTIVE' },
                },
              },
            },
          },
        },
        _count: {
          select: {
            listings: {
              where: { status: 'ACTIVE' },
            },
          },
        },
      },
    });

    if (!area) {
      return res.status(404).json({ error: 'Area not found' });
    }

    const response: any = {
      slug: area.slug,
      nameEn: area.nameEn,
      nameAm: area.nameAm,
      kind: area.kind,
      parentSlug: area.parent?.slug ?? null,
      parentNameEn: area.parent?.nameEn ?? null,
      parentNameAm: area.parent?.nameAm ?? null,
      count: area._count.listings,
    };

    if (area.kind === 'SUBCITY' && area.children.length > 0) {
      response.neighbourhoods = area.children.map(child => ({
        slug: child.slug,
        nameEn: child.nameEn,
        nameAm: child.nameAm,
        count: child._count.listings,
      }));
    }

    res.json(response);
  } catch (error) {
    console.error('Error fetching area:', error);
    res.status(500).json({ error: 'Failed to fetch area' });
  }
});

export default router;