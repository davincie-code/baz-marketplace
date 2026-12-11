/**
 * BAZ Marketplace Database Seed
 * 
 * Usage:
 *   pnpm --filter @baz/api db:seed              # Seed all reference data + demo listings
 *   pnpm --filter @baz/api db:seed --clear-demo # Remove demo listings only
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CATEGORIES } from '@baz/shared/constants/categories';
import { AREAS } from '@baz/shared/constants/areas';

const prisma = new PrismaClient();

async function hashCode(code: string): Promise<string> {
  return bcrypt.hash(code, 10);
}

async function seedCategories() {
  console.log('🌱 Seeding categories...');
  
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameEn: cat.nameEn,
        nameAm: cat.nameAm,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        supportsRent: cat.supportsRent,
        isActive: true,
      },
      create: {
        slug: cat.slug,
        nameEn: cat.nameEn,
        nameAm: cat.nameAm,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        supportsRent: cat.supportsRent,
        isActive: true,
      },
    });
  }
  console.log(`✅ Seeded ${CATEGORIES.length} categories`);
}

async function seedAreas() {
  console.log('🌱 Seeding areas...');
  
  // First, create all sub-cities
  const subCities = AREAS.filter(a => a.kind === 'SUBCITY');
  for (const area of subCities) {
    await prisma.area.upsert({
      where: { slug: area.slug },
      update: {
        nameEn: area.nameEn,
        nameAm: area.nameAm,
        kind: area.kind,
        parentId: null,
        sortOrder: area.sortOrder,
        isActive: true,
      },
      create: {
        slug: area.slug,
        nameEn: area.nameEn,
        nameAm: area.nameAm,
        kind: area.kind,
        parentId: null,
        sortOrder: area.sortOrder,
        isActive: true,
      },
    });
  }

  // Then create neighbourhoods with parent references
  const neighbourhoods = AREAS.filter(a => a.kind === 'NEIGHBOURHOOD');
  for (const area of neighbourhoods) {
    const parent = await prisma.area.findUnique({ where: { slug: area.parentSlug! } });
    if (!parent) {
      console.warn(`⚠️ Parent ${area.parentSlug} not found for ${area.slug}`);
      continue;
    }
    
    await prisma.area.upsert({
      where: { slug: area.slug },
      update: {
        nameEn: area.nameEn,
        nameAm: area.nameAm,
        kind: area.kind,
        parentId: parent.id,
        sortOrder: area.sortOrder,
        isActive: true,
      },
      create: {
        slug: area.slug,
        nameEn: area.nameEn,
        nameAm: area.nameAm,
        kind: area.kind,
        parentId: parent.id,
        sortOrder: area.sortOrder,
        isActive: true,
      },
    });
  }
  
  console.log(`✅ Seeded ${subCities.length} sub-cities and ${neighbourhoods.length} neighbourhoods`);
}

async function seedDemoListings() {
  console.log('🌱 Seeding demo listings...');
  
  // Get or create a demo user
  const demoPhone = '+251900000000';
  let demoUser = await prisma.user.findUnique({ where: { phone: demoPhone } });
  
  if (!demoUser) {
    demoUser = await prisma.user.create({
      data: {
        phone: demoPhone,
        name: 'Demo User',
        locale: 'en',
        trustTier: 'PHONE_VERIFIED',
        isDemo: true,
      },
    });
    console.log('✅ Created demo user');
  }

  // Demo listings data (from legacy prototype, marked as demo)
  const demoListings = [
    {
      categorySlug: 'vehicles',
      areaSlug: 'bole',
      title: 'Toyota Corolla 2018 — Excellent condition',
      description: 'Well maintained Toyota Corolla 2018 model with full service history. No accidents, clean interior and exterior. Automatic transmission, leather seats, sunroof, backup camera.',
      priceEtb: 2450000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Near Bole Medhanealem Church',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800'],
    },
    {
      categorySlug: 'vehicles',
      areaSlug: 'arada',
      title: 'Toyota Hiace 12-Seater for rent with driver',
      description: 'Comfortable 12-seater minibus available for daily rent with experienced driver. Perfect for group transport, airport transfers, city tours. Fuel included.',
      priceEtb: 4200,
      pricePeriod: 'DAY',
      negotiable: false,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Near Piazza',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800'],
    },
    {
      categorySlug: 'vehicles',
      areaSlug: 'merkato',
      title: 'Seat covers and car decoration set',
      description: 'Universal car seat covers and interior decoration set. Fits most sedan models. Easy to install, washable material. Various colors available.',
      priceEtb: 3500,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'NEW',
      contactPref: 'WHATSAPP',
      landmark: 'Merkato main market',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800'],
    },
    {
      categorySlug: 'property',
      areaSlug: 'kirkos',
      title: '2 bedroom apartment for rent, furnished',
      description: 'Modern 2 bedroom apartment fully furnished with appliances. Balcony, parking, 24hr security, backup generator. Water and internet included. Available immediately.',
      priceEtb: 32000,
      pricePeriod: 'MONTH',
      negotiable: false,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Near Kirkos sub-city office',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
    },
    {
      categorySlug: 'property',
      areaSlug: 'lideta',
      title: '1 bedroom furnished apartment, utilities included',
      description: 'Cozy 1 bedroom apartment with modern furnishings. All utilities (water, electricity, internet) included in rent. Secure building with elevator. Walking distance to shops.',
      priceEtb: 45000,
      pricePeriod: 'MONTH',
      negotiable: false,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Near Lideta market',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
    },
    {
      categorySlug: 'property',
      areaSlug: 'akaky-kaliti',
      title: '300 m² land for sale, title deed ready',
      description: 'Prime residential land 300 sq meters in developing area. Clean title deed ready for transfer. Corner plot with road access on two sides. Ideal for building villa or apartments.',
      priceEtb: 3800000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'NEW',
      contactPref: 'CALL',
      landmark: 'Near Akaky Kaliti industrial zone',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'],
    },
    {
      categorySlug: 'property',
      areaSlug: 'gullele',
      title: 'Studio apartment, furnished, water included',
      description: 'Compact studio apartment perfect for single professional. Fully furnished with kitchenette, water included. Secure compound, parking available. Close to main road.',
      priceEtb: 18000,
      pricePeriod: 'MONTH',
      negotiable: false,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Near Gullele bus station',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
    },
    {
      categorySlug: 'electronics',
      areaSlug: 'piazza',
      title: 'MacBook Air M1, 8GB / 256GB, 90% battery',
      description: 'Apple MacBook Air M1 chip, 8GB RAM, 256GB SSD. Space gray. Battery health 90%. Comes with original charger and box. No scratches, well maintained. Used for light development work.',
      priceEtb: 68000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Near Piazza post office',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
    },
    {
      categorySlug: 'electronics',
      areaSlug: 'yeka',
      title: 'Samsung 55 inch Smart TV, with wall mount',
      description: 'Samsung 55" 4K Smart TV (2022 model). Includes original wall mount and remote. All smart features working (Netflix, YouTube, etc). Excellent picture quality. Reason for selling: upgrading.',
      priceEtb: 38000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Yeka sub-city area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800'],
    },
    {
      categorySlug: 'electronics',
      areaSlug: 'bole',
      title: 'HP laptop with printer and full set',
      description: 'HP Pavilion laptop (i5, 8GB RAM, 512GB SSD) with HP DeskJet printer, laptop bag, and wireless mouse. Everything in working condition. Good for student or home office.',
      priceEtb: 52000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Bole Atlas area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800'],
    },
    {
      categorySlug: 'phones',
      areaSlug: 'bole',
      title: 'Samsung Galaxy A54, 128GB, boxed',
      description: 'Samsung Galaxy A54 5G, 128GB storage, 8GB RAM. Awesome graphite color. Comes with original box, charger, cable, and unused earphones. Screen protector applied from day one. No scratches.',
      priceEtb: 21000,
      pricePeriod: 'NONE',
      negotiable: false,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Bole Michael area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800'],
    },
    {
      categorySlug: 'phones',
      areaSlug: 'bole',
      title: 'iPhone 13 128GB, clean, no scratches',
      description: 'iPhone 13 128GB in Starlight. Battery health 88%. No scratches on screen or body. Comes with original box and charger. Face ID works perfectly. Selling because upgraded to 15.',
      priceEtb: 46000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Bole Bulbula',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800'],
    },
    {
      categorySlug: 'fashion',
      areaSlug: 'merkato',
      title: 'Traditional Ethiopian wedding dress, size M',
      description: 'Beautiful handmade traditional Ethiopian wedding dress (Kemis) with matching netela. Size M. Intricate embroidery on sleeves and hem. Worn once for ceremony. Dry cleaned and ready to wear.',
      priceEtb: 32000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Merkato traditional clothing section',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'],
    },
    {
      categorySlug: 'fashion',
      areaSlug: 'piazza',
      title: "Men's brown leather dress shoes, size 42",
      description: 'Genuine leather dress shoes in dark brown. Size 42 (EU). Worn only a few times, excellent condition. Leather sole, Goodyear welt construction. Comes with shoe trees and dust bags.',
      priceEtb: 4500,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Piazza shoe shops area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800'],
    },
    {
      categorySlug: 'home',
      areaSlug: 'yeka',
      title: 'L-shaped sofa set with cushions',
      description: 'Large L-shaped fabric sofa set (3+2+1 seater) with 6 matching cushions. Gray color, modern design. Removable washable covers. Very comfortable, barely used. Moving out sale.',
      priceEtb: 22000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Yeka residential area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
    },
    {
      categorySlug: 'home',
      areaSlug: 'kolfe-keranio',
      title: 'Office desk and swivel chair set',
      description: 'Modern office desk (140x70cm) with ergonomic swivel chair. Desk has cable management, drawer unit. Chair has lumbar support, height adjustment. Both in excellent condition.',
      priceEtb: 14500,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'CALL',
      landmark: 'Kolfe Keranio industrial area',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800'],
    },
    {
      categorySlug: 'home',
      areaSlug: 'kirkos',
      title: 'Office furniture bundle — 10 desks and chairs',
      description: 'Complete office furniture set: 10 executive desks (160x80cm) with 10 matching ergonomic chairs. All matching dark wood finish. Perfect for new office setup. Bulk discount applied.',
      priceEtb: 95000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Kirkos business district',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    },
    {
      categorySlug: 'jobs',
      areaSlug: 'kolfe-keranio',
      title: 'Custom woodwork — wardrobe and kitchen',
      description: 'Professional custom woodwork services. Design and build fitted wardrobes, kitchen cabinets, shelving units. Quality materials (MDF, HDF, solid wood). Free measurement and design consultation. 5-year warranty.',
      priceEtb: 18000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'NEW',
      contactPref: 'CALL',
      landmark: 'Kolfe Keranio workshop',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800'],
    },
    {
      categorySlug: 'jobs',
      areaSlug: 'akaky-kaliti',
      title: 'Computer repair and software installation',
      description: 'Professional computer repair: hardware diagnostics, virus removal, Windows/Linux installation, data recovery, upgrades. On-site service available. 10+ years experience. Fair prices, quick turnaround.',
      priceEtb: 1500,
      pricePeriod: 'NONE',
      negotiable: false,
      condition: 'NEW',
      contactPref: 'WHATSAPP',
      landmark: 'Akaky Kaliti center',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800'],
    },
    {
      categorySlug: 'home',
      areaSlug: 'piazza',
      title: 'Ethiopian coffee set — jebena and 6 cups',
      description: 'Traditional Ethiopian coffee ceremony set: clay jebena (coffee pot), 6 ceramic cups (sini) with saucers, roasting pan, incense burner. Handmade, authentic design. Perfect gift or home use.',
      priceEtb: 6500,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'NEW',
      contactPref: 'CALL',
      landmark: 'Piazza traditional crafts',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800'],
    },
    {
      categorySlug: 'sports',
      areaSlug: 'bole',
      title: 'Mountain bicycle with front basket',
      description: '26" mountain bike, 21-speed Shimano gears, front suspension, disc brakes. Includes front basket, water bottle holder, lock, and pump. Good condition, recently serviced. Great for city commuting.',
      priceEtb: 12000,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'USED',
      contactPref: 'WHATSAPP',
      landmark: 'Bole cycling routes',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800'],
    },
    {
      categorySlug: 'groceries',
      areaSlug: 'merkato',
      title: 'Wholesale avocado and fruit box',
      description: 'Fresh Hass avocados direct from farm. Box of 20 large avocados (approx 4kg). Also available: mangoes, papayas, bananas in wholesale quantities. Daily delivery to Merkato. Best prices for retailers.',
      priceEtb: 2800,
      pricePeriod: 'NONE',
      negotiable: false,
      condition: 'NEW',
      contactPref: 'CALL',
      landmark: 'Merkato fruit wholesale section',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1519163549553-6499b7b0dc1c?w=800'],
    },
    {
      categorySlug: 'livestock',
      areaSlug: 'sendafa',
      title: 'Broiler chicken, live, price per kg',
      description: 'Healthy broiler chickens raised on quality feed. Live weight 2-2.5kg each. Price per kg. Vaccinated, antibiotic-free. Minimum order 50 birds. Delivery available within Addis. Bulk discounts for farms.',
      priceEtb: 320,
      pricePeriod: 'NONE',
      negotiable: true,
      condition: 'NEW',
      contactPref: 'WHATSAPP',
      landmark: 'Sendafa poultry farms',
      status: 'ACTIVE',
      isDemo: true,
      images: ['https://images.unsplash.com/photo-1516624541709-2a7a4d4f299c?w=800'],
    },
  ];

  let created = 0;
  for (const listingData of demoListings) {
    const category = await prisma.category.findUnique({ where: { slug: listingData.categorySlug } });
    const area = await prisma.area.findUnique({ where: { slug: listingData.areaSlug } });
    
    if (!category || !area) {
      console.warn(`⚠️ Skipping listing: category or area not found (${listingData.categorySlug}, ${listingData.areaSlug})`);
      continue;
    }

    // Generate slug from title
    const baseSlug = listingData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 80);
    const slug = `${baseSlug}-${Date.now().toString(36)}-${created}`;

    const listing = await prisma.listing.create({
      data: {
        slug,
        userId: demoUser.id,
        categoryId: category.id,
        areaId: area.id,
        title: listingData.title,
        description: listingData.description,
        priceEtb: listingData.priceEtb,
        pricePeriod: listingData.pricePeriod as any,
        negotiable: listingData.negotiable,
        condition: listingData.condition as any,
        contactPref: listingData.contactPref as any,
        landmark: listingData.landmark,
        status: listingData.status as any,
        isDemo: true,
        publishedAt: new Date(),
        images: {
          create: listingData.images.map((url, idx) => ({
            key: url, // Using URL as key for demo
            sortOrder: idx,
          })),
        },
      },
    });
    created++;
  }
  
  console.log(`✅ Seeded ${created} demo listings`);
}

async function clearDemoListings() {
  console.log('🧹 Clearing demo listings...');
  
  // Delete demo listings and their images (cascade)
  const deletedListings = await prisma.listing.deleteMany({
    where: { isDemo: true },
  });
  
  // Delete demo user if no other listings
  const remainingListings = await prisma.listing.count({ where: { userId: { startsWith: 'demo' } } });
  if (remainingListings === 0) {
    await prisma.user.deleteMany({ where: { isDemo: true } });
    console.log('✅ Deleted demo user');
  }
  
  console.log(`✅ Cleared ${deletedListings.count} demo listings`);
}

async function main() {
  const args = process.argv.slice(2);
  const clearDemo = args.includes('--clear-demo');

  try {
    if (clearDemo) {
      await clearDemoListings();
    } else {
      await seedCategories();
      await seedAreas();
      await seedDemoListings();
    }
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();