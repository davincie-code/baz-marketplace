import { describe, it, expect } from 'vitest';
import { AREAS, getAreaBySlug, getSubCities, getNeighbourhoods, getAreaName, getAreaDisplayName } from './areas';

describe('Areas', () => {
  it('has 11 sub-cities', () => {
    const subCities = AREAS.filter(a => a.kind === 'SUBCITY');
    expect(subCities).toHaveLength(11);
  });

  it('has correct sub-city slugs', () => {
    const subCities = getSubCities().map(a => a.slug);
    expect(subCities).toEqual([
      'addis-ketema',
      'akaky-kaliti',
      'arada',
      'bole',
      'gullele',
      'kirkos',
      'kolfe-keranio',
      'lemi-kura',
      'lideta',
      'nifas-silk-lafto',
      'yeka',
    ]);
  });

  it('does not include Shashemene', () => {
    const shashemene = AREAS.find(a => a.slug === 'shashemene');
    expect(shashemene).toBeUndefined();
  });

  it('Merkato, Piazza, CMC are neighbourhoods under Arada', () => {
    const aradaNeighbourhoods = getNeighbourhoods('arada').map(a => a.slug);
    expect(aradaNeighbourhoods).toContain('merkato');
    expect(aradaNeighbourhoods).toContain('piazza');
    expect(aradaNeighbourhoods).toContain('cmc');
  });

  it('Megenagna is a neighbourhood under Kirkos', () => {
    const kirkosNeighbourhoods = getNeighbourhoods('kirkos').map(a => a.slug);
    expect(kirkosNeighbourhoods).toContain('megenagna');
  });

  it('getAreaBySlug returns correct area', () => {
    const bole = getAreaBySlug('bole');
    expect(bole).toBeDefined();
    expect(bole?.nameEn).toBe('Bole');
    expect(bole?.nameAm).toBe('ቦሌ');
    expect(bole?.kind).toBe('SUBCITY');
  });

  it('getAreaName returns correct localization', () => {
    expect(getAreaName('bole', 'en')).toBe('Bole');
    expect(getAreaName('bole', 'am')).toBe('ቦሌ');
    expect(getAreaName('merkato', 'am')).toBe('መርካቶ');
    expect(getAreaName('unknown', 'en')).toBe('unknown');
  });

  it('getAreaDisplayName shows parent for neighbourhoods', () => {
    expect(getAreaDisplayName('bole', 'en')).toBe('Bole');
    expect(getAreaDisplayName('merkato', 'en')).toBe('Arada — Merkato');
    expect(getAreaDisplayName('merkato', 'am')).toBe('አራዳ — መርካቶ');
  });

  it('Amharic names use corrected spellings', () => {
    const kirkos = getAreaBySlug('kirkos');
    expect(kirkos?.nameAm).toBe('ቂርቆስ');

    const lideta = getAreaBySlug('lideta');
    expect(lideta?.nameAm).toBe('ልደታ');

    const yeka = getAreaBySlug('yeka');
    expect(yeka?.nameAm).toBe('የካ');

    const property = AREAS.find(a => a.slug === 'property');
    // Property is a category, not an area - check categories separately
  });
});