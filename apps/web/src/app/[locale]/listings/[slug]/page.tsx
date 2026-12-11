/**
 * Listing Detail Page
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams, notFound } from 'next/navigation';
import { ListingDetail } from '@/components/listings/ListingDetail';
import { listingsApi, type Listing } from '@/lib/api';

export default function ListingDetailPage() {
  const t = useTranslations('listings.detail');
  const params = useParams();
  const slug = params.slug as string;
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await listingsApi.getById(slug);
        setListing(res.listing);
      } catch (err: any) {
        if (err.status === 404) {
          notFound();
        }
        setError(err.message || t('loadError'));
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {t('notFound')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {error || t('listingNotFound')}
          </p>
          <a href="/listings" className="text-primary-500 hover:underline">
            {t('backToListings')}
          </a>
        </div>
      </div>
    );
  }

  return <ListingDetail listing={listing} />;
}