/**
 * Listings Page - Browse and search listings
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ListingCard } from '@/components/listings/ListingCard';
import { ListingForm } from '@/components/listings/ListingForm';
import { categoriesApi, areasApi, listingsApi, type Listing } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Search, Filter, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'new', label: 'Newest' },
  { value: 'old', label: 'Oldest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;

const CONDITIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'USED', label: 'Used' },
] as const;

export default function ListingsPage() {
  const t = useTranslations('listings.page');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Array<{ slug: string; nameEn: string; nameAm: string }>>([]);
  const [areas, setAreas] = useState<Array<{ slug: string; nameEn: string; nameAm: string; kind: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    cat: searchParams.get('cat') || '',
    area: searchParams.get('area') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    condition: searchParams.get('condition') || '',
    sort: searchParams.get('sort') || 'new',
  });

  const loadCategories = useCallback(async () => {
    try {
      const res = await categoriesApi.getAll();
      setCategories(res.categories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  }, []);

  const loadAreas = useCallback(async () => {
    try {
      const res = await areasApi.getAll();
      setAreas(res.areas);
    } catch (error) {
      console.error('Failed to load areas:', error);
    }
  }, []);

  const fetchListings = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params: any = { ...filters };
      if (!reset) params.cursor = nextCursor;
      if (!params.q) delete params.q;
      if (!params.cat) delete params.cat;
      if (!params.area) delete params.area;
      if (!params.minPrice) delete params.minPrice;
      if (!params.maxPrice) delete params.maxPrice;
      if (!params.condition) delete params.condition;

      const res = await listingsApi.getAll(params);
      
      if (reset) {
        setListings(res.listings);
      } else {
        setListings(prev => [...prev, ...res.listings]);
      }
      setHasMore(res.hasMore);
      setNextCursor(res.nextCursor);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters, nextCursor]);

  useEffect(() => {
    loadCategories();
    loadAreas();
  }, [loadCategories, loadAreas]);

  useEffect(() => {
    fetchListings(true);
  }, [fetchListings]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    // Update URL
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    router.push(`?${newParams.toString()}`, { scroll: false });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange('q', filters.q);
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      fetchListings(false);
    }
  };

  const clearFilters = () => {
    const cleared = {
      q: '',
      cat: '',
      area: '',
      minPrice: '',
      maxPrice: '',
      condition: '',
      sort: 'new',
    };
    setFilters(cleared);
    router.push('/listings', { scroll: false });
  };

  const hasActiveFilters = filters.q || filters.cat || filters.area || filters.minPrice || filters.maxPrice || filters.condition;

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    setCreating(false);
    fetchListings(true);
  };

  if (showCreateForm) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="mb-6 flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={() => setShowCreateForm(false)}>
              <X className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold">{t('createListing')}</h1>
            <div className="w-10" />
          </div>
          <ListingForm onSuccess={handleCreateSuccess} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-2xl font-bold">{t('listings')}</h1>
            
            {user?.trustTier === 'PHONE_VERIFIED' || user?.trustTier === 'ACTIVE_SELLER' || user?.trustTier === 'ID_VERIFIED' ? (
              <Button onClick={() => setShowCreateForm(true)} leftIcon={<Plus className="h-4 w-4" />}>
                {t('postAd')}
              </Button>
            ) : (
              <Button variant="outline" onClick={() => openAuthModal('POST_AD')}>
                {t('postAd')}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <form onSubmit={handleSearch} className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder={t('searchPlaceholder')}
                value={filters.q}
                onChange={e => setFilters(prev => ({ ...prev, q: e.target.value }))}
                className="pl-10"
              />
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Select value={filters.cat} onValueChange={v => handleFilterChange('cat', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('allCategories')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.slug} value={cat.slug}>
                        {cat.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-[200px]">
                <Select value={filters.area} onValueChange={v => handleFilterChange('area', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('allAreas')} />
                  </SelectTrigger>
                  <SelectContent>
                    {areas.filter(a => a.kind === 'SUBCITY').map(area => (
                      <SelectItem key={area.slug} value={area.slug}>
                        {area.nameEn}
                      </SelectItem>
                    ))}
                    {areas.filter(a => a.kind === 'NEIGHBOURHOOD').map(area => (
                      <SelectItem key={area.slug} value={area.slug} className="pl-8">
                        — {area.nameEn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 min-w-[280px]">
                <Input
                  type="number"
                  placeholder={t('minPrice')}
                  value={filters.minPrice}
                  onChange={e => handleFilterChange('minPrice', e.target.value)}
                  className="w-24"
                />
                <Input
                  type="number"
                  placeholder={t('maxPrice')}
                  value={filters.maxPrice}
                  onChange={e => handleFilterChange('maxPrice', e.target.value)}
                  className="w-24"
                />
              </div>

              <div className="flex-1 min-w-[150px]">
                <Select value={filters.condition} onValueChange={v => handleFilterChange('condition', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('allConditions')} />
                  </SelectTrigger>
                  <SelectContent>
                    {CONDITIONS.map(c => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-[180px]">
                <Select value={filters.sort} onValueChange={v => handleFilterChange('sort', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('sortBy')} />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map(s => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hasActiveFilters && (
              <Button type="button" variant="ghost" size="sm" onClick={clearFilters} className="text-red-500 hover:text-red-600">
                <X className="h-4 w-4 mr-1" />
                {t('clearFilters')}
              </Button>
            )}
          </form>
        </div>
      </div>

      {/* Results */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/3] bg-gray-200 dark:bg-gray-700 rounded-lg" />
                <div className="mt-3 h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="mt-2 h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                <div className="mt-2 h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-16">
            <Search className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {t('noListingsFound')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {t('noListingsDescription')}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                {t('clearFilters')}
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <Button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="w-full md:w-auto"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('loadingMore')}
                    </>
                  ) : (
                    t('loadMore')
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

// Import missing icon
import { Plus } from 'lucide-react';