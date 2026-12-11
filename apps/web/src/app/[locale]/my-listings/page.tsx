/**
 * My Listings Page
 */

'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ListingCard } from '@/components/listings/ListingCard';
import { ListingForm } from '@/components/listings/ListingForm';
import { listingsApi, type Listing } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';
import { Plus, Loader2, Trash2, Edit2, Eye } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING', label: 'Pending Review' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SOLD', label: 'Sold' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'REMOVED', label: 'Removed' },
] as const;

export default function MyListingsPage() {
  const t = useTranslations('listings.myListings');
  const router = useRouter();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [statusFilter, setStatusFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchListings = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (!reset) params.cursor = nextCursor;

      const res = await listingsApi.getMyListings(params);
      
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
  }, [statusFilter, nextCursor]);

  useEffect(() => {
    fetchListings(true);
  }, [fetchListings]);

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setNextCursor(undefined);
    fetchListings(true);
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      fetchListings(false);
    }
  };

  const handleEdit = (listing: Listing) => {
    setEditingId(listing.id);
  };

  const handleEditSuccess = () => {
    setEditingId(null);
    fetchListings(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('confirmDelete'))) return;
    
    setDeletingId(id);
    try {
      await listingsApi.delete(id);
      setListings(prev => prev.filter(l => l.id !== id));
    } catch (error: any) {
      alert(error.message || t('deleteError'));
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      DRAFT: t('draft'),
      PENDING: t('pending'),
      ACTIVE: t('active'),
      SOLD: t('sold'),
      EXPIRED: t('expired'),
      REMOVED: t('removed'),
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      PENDING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      ACTIVE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      SOLD: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      EXPIRED: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      REMOVED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (!user) {
    React.useEffect(() => {
      openAuthModal();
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">{t('myListings')}</h1>
            <p className="text-gray-600 dark:text-gray-400">{t('myListingsDescription')}</p>
          </div>
          <Button onClick={() => router.push('/listings/create')} leftIcon={<Plus className="h-4 w-4" />}>
            {t('createNewListing')}
          </Button>
        </div>

        {/* Filter */}
        <div className="mb-6 flex items-center gap-4">
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t('allStatus')} />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map(s => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
              <Plus className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {t('noListingsYet')}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {t('noListingsDescription')}
              </p>
              <Button onClick={() => router.push('/listings/create')} leftIcon={<Plus className="h-4 w-4" />}>
                {t('createFirstListing')}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map(listing => (
                <div key={listing.id} className="relative">
                  <ListingCard listing={listing} variant="grid" showFavorite={false} />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(listing)}
                      disabled={editingId !== null || deletingId === listing.id}
                      className="bg-white/90 dark:bg-gray-800/90"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(listing.id)}
                      disabled={deletingId === listing.id || editingId !== null}
                      className="bg-white/90 dark:bg-gray-800/90 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Link
                      href={`/listings/${listing.slug}`}
                      className="p-2 rounded-lg bg-white/90 dark:bg-gray-800/90 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className={cn('px-2 py-1 text-xs font-medium rounded', getStatusColor(listing.status))}>
                      {getStatusLabel(listing.status)}
                    </span>
                  </div>
                </div>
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

        {/* Edit Form Modal */}
        {editingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b p-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">{t('editListing')}</h2>
                <Button variant="ghost" size="icon" onClick={() => setEditingId(null)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="p-4">
                {listings.find(l => l.id === editingId) && (
                  <ListingForm
                    initialData={listings.find(l => l.id === editingId)!}
                    onSuccess={handleEditSuccess}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { X } from 'lucide-react';