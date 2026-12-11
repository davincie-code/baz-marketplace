/**
 * Listing Card Component
 * Displays listing in grid/list view with image, title, price, location
 */

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { formatPhoneForDisplay } from '@/lib/utils';
import { MapPin, Heart, Eye, Tag } from 'lucide-react';
import { FavoriteButton } from './FavoriteButton';
import type { Listing } from '@/lib/api';

interface ListingCardProps {
  listing: Listing;
  variant?: 'grid' | 'list';
  showFavorite?: boolean;
  className?: string;
}

export function ListingCard({ listing, variant = 'grid', showFavorite = true, className }: ListingCardProps) {
  const t = useTranslations('listings.card');
  const primaryImage = listing.primaryImage || listing.images?.[0];
  const pricePeriodLabel = listing.pricePeriod === 'DAY' ? '/day' : listing.pricePeriod === 'MONTH' ? '/month' : '';

  if (variant === 'list') {
    return (
      <Link
        href={`/listings/${listing.slug}`}
        className={cn(
          'flex gap-4 p-4 border rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
          className
        )}
      >
        <div className="relative w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
          {primaryImage?.url ? (
            <Image
              src={primaryImage.url}
              alt={listing.title}
              fill
              className="object-cover"
              sizes="128px"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-gray-400">
              <Tag className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
              <span className="font-medium text-gray-900 dark:text-gray-100">{listing.category.nameEn}</span>
              <span>·</span>
              <span>{listing.area.nameEn}</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate mb-1">
              {listing.title}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
              {listing.description}
            </p>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t">
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {listing.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {listing._count?.favorites || 0}
              </span>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {listing.priceEtb.toLocaleString()}<span className="text-base font-normal">{pricePeriodLabel}</span>
              </p>
              {listing.negotiable && (
                <span className="text-xs text-primary-500 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded">
                  {t('negotiable')}
                </span>
              )}
            </div>
          </div>
        </div>

        {showFavorite && (
          <div className="flex-shrink-0 ml-4 flex items-start">
            <FavoriteButton listingId={listing.id} initialFavorited={listing.isFavorited} size="icon" />
          </div>
        )}
      </Link>
    );
  }

  return (
    <Link
      href={`/listings/${listing.slug}`}
      className={cn(
        'group flex flex-col bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 transition-shadow hover:shadow-lg',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {primaryImage?.url ? (
          <Image
            src={primaryImage.url}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full bg-gray-100 dark:bg-gray-700">
            <Tag className="h-16 w-16 text-gray-400" />
          </div>
        )}

        {showFavorite && (
          <div className="absolute top-2 right-2 z-10">
            <FavoriteButton listingId={listing.id} initialFavorited={listing.isFavorited} size="icon" />
          </div>
        )}

        {listing.condition === 'NEW' && (
          <span className="absolute top-2 left-2 bg-primary-500 text-white text-xs font-medium px-2 py-1 rounded">
            {t('new')}
          </span>
        )}

        {listing.isDemo && (
          <span className="absolute bottom-2 left-2 bg-gray-900/80 text-white text-xs px-2 py-1 rounded">
            {t('demo')}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
          <span className="font-medium text-gray-900 dark:text-gray-100">{listing.category.nameEn}</span>
          <span>·</span>
          <span className="flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            {listing.area.nameEn}
          </span>
        </div>

        <h3 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 mb-2 group-hover:text-primary-500 transition-colors">
          {listing.title}
        </h3>

        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 flex-1 mb-3">
          {listing.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {listing.viewCount}
            </span>
            {showFavorite && (
              <span className="flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" />
                {listing._count?.favorites || 0}
              </span>
            )}
          </div>

          <div className="text-right">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {listing.priceEtb.toLocaleString()}<span className="text-base font-normal text-gray-500">{pricePeriodLabel}</span>
            </p>
            {listing.negotiable && (
              <span className="text-xs text-primary-500 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded">
                {t('negotiable')}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}