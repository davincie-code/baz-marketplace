/**
 * BAZ Marketplace Areas
 * 11 official Addis Ababa sub-cities + neighbourhoods under each
 * Merkato, Piazza, CMC, Megenagna are neighbourhoods, not sub-cities
 * Shashemene removed (not in Addis)
 */
export interface Area {
  slug: string;
  nameEn: string;
  nameAm: string;
  kind: 'SUBCITY' | 'NEIGHBOURHOOD';
  parentSlug?: string;
  sortOrder: number;
}

export const AREAS: Area[] = [
  // Sub-cities (11 official)
  { slug: 'addis-ketema', nameEn: 'Addis Ketema', nameAm: 'አዲስ ከተማ', kind: 'SUBCITY', sortOrder: 1 },
  { slug: 'akaky-kaliti', nameEn: 'Akaky Kaliti', nameAm: 'አካኪ ካሊቲ', kind: 'SUBCITY', sortOrder: 2 },
  { slug: 'arada', nameEn: 'Arada', nameAm: 'አራዳ', kind: 'SUBCITY', sortOrder: 3 },
  { slug: 'bole', nameEn: 'Bole', nameAm: 'ቦሌ', kind: 'SUBCITY', sortOrder: 4 },
  { slug: 'gullele', nameEn: 'Gullele', nameAm: 'ጉለሌ', kind: 'SUBCITY', sortOrder: 5 },
  { slug: 'kirkos', nameEn: 'Kirkos', nameAm: 'ቂርቆስ', kind: 'SUBCITY', sortOrder: 6 },
  { slug: 'kolfe-keranio', nameEn: 'Kolfe Keranio', nameAm: 'ኮልፌ ከራኒዮ', kind: 'SUBCITY', sortOrder: 7 },
  { slug: 'lemi-kura', nameEn: 'Lemi Kura', nameAm: 'ሌሚ ኩራ', kind: 'SUBCITY', sortOrder: 8 },
  { slug: 'lideta', nameEn: 'Lideta', nameAm: 'ልደታ', kind: 'SUBCITY', sortOrder: 9 },
  { slug: 'nifas-silk-lafto', nameEn: 'Nifas Silk-Lafto', nameAm: 'ንፋስ ስልክ ላፍቶ', kind: 'SUBCITY', sortOrder: 10 },
  { slug: 'yeka', nameEn: 'Yeka', nameAm: 'የካ', kind: 'SUBCITY', sortOrder: 11 },

  // Neighbourhoods under sub-cities
  // Bole sub-city
  { slug: 'bole-atlas', nameEn: 'Bole Atlas', nameAm: 'ቦሌ አትላስ', kind: 'NEIGHBOURHOOD', parentSlug: 'bole', sortOrder: 1 },
  { slug: 'bole-michael', nameEn: 'Bole Michael', nameAm: 'ቦሌ ሚካኤል', kind: 'NEIGHBOURHOOD', parentSlug: 'bole', sortOrder: 2 },
  { slug: 'bole-bulbula', nameEn: 'Bole Bulbula', nameAm: 'ቦሌ ቡልቡላ', kind: 'NEIGHBOURHOOD', parentSlug: 'bole', sortOrder: 3 },
  { slug: 'ayat', nameEn: 'Ayat', nameAm: 'አያት', kind: 'NEIGHBOURHOOD', parentSlug: 'bole', sortOrder: 4 },
  { slug: 'geri', nameEn: 'Geri', nameAm: 'ጌሪ', kind: 'NEIGHBOURHOOD', parentSlug: 'bole', sortOrder: 5 },

  // Arada sub-city
  { slug: 'merkato', nameEn: 'Merkato', nameAm: 'መርካቶ', kind: 'NEIGHBOURHOOD', parentSlug: 'arada', sortOrder: 1 },
  { slug: 'piazza', nameEn: 'Piazza', nameAm: 'ፒያዛ', kind: 'NEIGHBOURHOOD', parentSlug: 'arada', sortOrder: 2 },
  { slug: 'cmc', nameEn: 'CMC', nameAm: 'ሲኤምሲ', kind: 'NEIGHBOURHOOD', parentSlug: 'arada', sortOrder: 3 },

  // Kirkos sub-city
  { slug: 'megenagna', nameEn: 'Megenagna', nameAm: 'መገናኛ', kind: 'NEIGHBOURHOOD', parentSlug: 'kirkos', sortOrder: 1 },
  { slug: 'kazanchis', nameEn: 'Kazanchis', nameAm: 'ካዛንቺስ', kind: 'NEIGHBOURHOOD', parentSlug: 'kirkos', sortOrder: 2 },

  // Yeka sub-city
  { slug: 'saris', nameEn: 'Saris', nameAm: 'ሳሪስ', kind: 'NEIGHBOURHOOD', parentSlug: 'yeka', sortOrder: 1 },
  { slug: 'lamberet', nameEn: 'Lamberet', nameAm: 'ላምበረት', kind: 'NEIGHBOURHOOD', parentSlug: 'yeka', sortOrder: 2 },
  { slug: 'kotebe', nameEn: 'Kotebe', nameAm: 'ቆጤበ', kind: 'NEIGHBOURHOOD', parentSlug: 'yeka', sortOrder: 3 },

  // Addis Ketema sub-city
  { slug: 'sendafa', nameEn: 'Sendafa', nameAm: 'ሰንዳፋ', kind: 'NEIGHBOURHOOD', parentSlug: 'addis-ketema', sortOrder: 1 },
] as const;

export function getAreaBySlug(slug: string): Area | undefined {
  return AREAS.find(a => a.slug === slug);
}

export function getSubCities(): Area[] {
  return AREAS.filter(a => a.kind === 'SUBCITY').sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getNeighbourhoods(parentSlug?: string): Area[] {
  return AREAS.filter(a => a.kind === 'NEIGHBOURHOOD' && a.parentSlug === parentSlug)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getAreaName(slug: string, locale: 'en' | 'am'): string {
  const area = getAreaBySlug(slug);
  if (!area) return slug;
  return locale === 'am' ? area.nameAm : area.nameEn;
}

export function getAreaDisplayName(slug: string, locale: 'en' | 'am'): string {
  const area = getAreaBySlug(slug);
  if (!area) return slug;

  if (area.kind === 'SUBCITY') {
    return locale === 'am' ? area.nameAm : area.nameEn;
  }

  const parent = area.parentSlug ? getAreaBySlug(area.parentSlug) : null;
  const parentName = parent ? (locale === 'am' ? parent.nameAm : parent.nameEn) : '';
  const name = locale === 'am' ? area.nameAm : area.nameEn;

  return parentName ? `${parentName} — ${name}` : name;
}

export const SUBCITY_SLUGS = getSubCities().map(a => a.slug);
export type SubCitySlug = (typeof SUBCITY_SLUGS)[number];