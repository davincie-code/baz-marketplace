/**
 * BAZ Marketplace Categories
 * 10 core categories with icons matching the legacy prototype
 */
export const CATEGORIES = [
  {
    slug: 'vehicles',
    nameEn: 'Vehicles & Parts',
    nameAm: 'ተሽከርካሪዎች እና ክፍሎች',
    icon: 'car',
    sortOrder: 1,
    supportsRent: true,
  },
  {
    slug: 'property',
    nameEn: 'Property',
    nameAm: 'ንብረት',
    icon: 'home',
    sortOrder: 2,
    supportsRent: true,
  },
  {
    slug: 'electronics',
    nameEn: 'Electronics',
    nameAm: 'የኤሌክትሮኒክስ',
    icon: 'cpu',
    sortOrder: 3,
    supportsRent: false,
  },
  {
    slug: 'phones',
    nameEn: 'Phones & Tablets',
    nameAm: 'ስልኮና ሸካማዎች',
    icon: 'phone',
    sortOrder: 4,
    supportsRent: false,
  },
  {
    slug: 'fashion',
    nameEn: 'Fashion & Accessories',
    nameAm: 'ልብስና ሸካማዎች',
    icon: 'shirt',
    sortOrder: 5,
    supportsRent: false,
  },
  {
    slug: 'home',
    nameEn: 'Furniture & Home',
    nameAm: 'የቤት ዕቃ',
    icon: 'sofa',
    sortOrder: 6,
    supportsRent: false,
  },
  {
    slug: 'jobs',
    nameEn: 'Jobs & Services',
    nameAm: 'ሥራና አገልግሎት',
    icon: 'briefcase',
    sortOrder: 7,
    supportsRent: false,
  },
  {
    slug: 'groceries',
    nameEn: 'Groceries & Produce',
    nameAm: 'ምግብና ምርት',
    icon: 'basket',
    sortOrder: 8,
    supportsRent: false,
  },
  {
    slug: 'sports',
    nameEn: 'Sports & Fitness',
    nameAm: 'ስፖርትና ምዝናን',
    icon: 'ball',
    sortOrder: 9,
    supportsRent: false,
  },
  {
    slug: 'livestock',
    nameEn: 'Livestock & Poultry',
    nameAm: 'እርሻና የወፍ ብርሃት',
    icon: 'livestock',
    sortOrder: 10,
    supportsRent: false,
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find(c => c.slug === slug);
}

export function getCategoryName(slug: string, locale: 'en' | 'am'): string {
  const cat = getCategoryBySlug(slug);
  if (!cat) return slug;
  return locale === 'am' ? cat.nameAm : cat.nameEn;
}