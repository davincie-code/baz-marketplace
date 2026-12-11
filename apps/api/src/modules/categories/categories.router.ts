import { Router, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { z } from 'zod';

const router: Router = Router();

/**
 * GET /v1/categories
 * Returns all active categories with live listing counts
 */
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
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
    });

    const response = categories.map(cat => ({
      slug: cat.slug,
      nameEn: cat.nameEn,
      nameAm: cat.nameAm,
      icon: cat.icon,
      supportsRent: cat.supportsRent,
      count: cat._count.listings,
    }));

    res.json(response);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * GET /v1/categories/:slug
 * Returns a single category with live count
 */
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    
    const category = await prisma.category.findUnique({
      where: { slug, isActive: true },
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

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({
      slug: category.slug,
      nameEn: category.nameEn,
      nameAm: category.nameAm,
      icon: category.icon,
      supportsRent: category.supportsRent,
      count: category._count.listings,
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

export default router;