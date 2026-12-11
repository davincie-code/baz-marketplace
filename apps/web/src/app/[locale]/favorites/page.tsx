/**
 * Favorites Page
 */

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { ListingCard } from '@/components/listings/ListingCard';
import { listingsApi, type Listing } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Loader2, Heart } from 'lucide-react';

export default function FavoritesPage() {
  const t = useTranslations('listings.favorites');
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>();

  const fetchFavorites = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params: any = {};
      if (!reset) params.cursor = nextCursor;

      const res = await listingsApi.getFavorites(params);
      
      if (reset) {
        setListings(res.listings);
      } else {
        setListings(prev => [...prev, ...res.listings]);
      }
      setHasMore(res.hasMore);
      setNextCursor(res.nextCursor);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [nextCursor]);

  useEffect(() => {
    fetchFavorites(true);
  }, [fetchFavorites]);

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      fetchFavorites(false);
    }
  };

  if (!user) {
    React.useEffect(() => {
      openAuthModal('SAVE_LISTING');
    }, [openAuthModal]);

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">{t('redirectingToLogin')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Heart className="h-6 w-6 text-red-500" />
            {t('myFavorites')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{t('favoritesDescription')}</p>
        </div>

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
            <div className="bg-white dark:bg-gray-800 rounded-lg border p-12 max-w-md mx-auto">
              <Heart className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {t('noFavoritesYet')}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {t('noFavoritesDescription')}
              </p>
              <a href="/listings" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
                <Search className="h-5 w-5" />
                {t('browseListings')}
              </a>
            </div>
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
      </div>
    </div>
  );
}

import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';