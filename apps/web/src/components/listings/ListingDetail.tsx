/**
 * Listing Detail Page Component
 * Full detail view for a single listing
 */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { cn, formatPhoneForDisplay } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { FavoriteButton } from './FavoriteButton';
import { ReportListing } from './ReportListing';
import { Avatar } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { MapPin, Phone, MessageCircle, Clock, Eye, Heart, Tag, User, Shield, Flag } from 'lucide-react';
import { listingsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import type { Listing } from '@/lib/api';

interface ListingDetailProps {
  listing: Listing;
}

export function ListingDetail({ listing: initialListing }: ListingDetailProps) {
  const t = useTranslations('listings.detail');
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(initialListing);
  const [showReport, setShowReport] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const images = listing.images || [];
  const primaryImage = images[0];
  const isOwner = listing.isOwner;
  const canContact = listing.canContact && user && !isOwner;

  const pricePeriodLabel = listing.pricePeriod === 'DAY' ? '/day' : listing.pricePeriod === 'MONTH' ? '/month' : '';

  const handleContactSeller = async () => {
    if (!user) {
      // Store the action to resume after login
      toast({ title: t('loginRequired'), variant: 'destructive' });
      return;
    }
    setShowContactModal(true);
  };

  const handleDelete = async () => {
    if (!confirm(t('confirmDelete'))) return;

    setIsDeleting(true);
    try {
      await listingsApi.delete(listing.id);
      toast({ title: t('listingDeleted') });
      router.push('/my-listings');
    } catch (error: any) {
      toast({ title: error.message || t('error'), variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getConditionLabel = (condition: string) => {
    return condition === 'NEW' ? t('new') : t('used');
  };

  const getContactPrefLabel = (pref: string) => {
    const labels: Record<string, string> = {
      CALL: t('call'),
      WHATSAPP: t('whatsapp'),
      TELEGRAM: t('telegram'),
    };
    return labels[pref] || pref;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Image Gallery */}
      <div className="relative">
        <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
          {primaryImage?.url ? (
            <Image
              src={primaryImage.url}
              alt={listing.title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-gray-400">
              <Tag className="h-24 w-24" />
            </div>
          )}
        </div>

        {/* Image thumbnails */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2">
            {images.map((image, index) => (
              <button
                key={image.key}
                onClick={() => setActiveImageIndex(index)}
                className={cn(
                  'relative w-16 h-16 rounded overflow-hidden border-2 transition-all',
                  index === activeImageIndex
                    ? 'border-primary-500'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                )}
                aria-label={`${t('image')} ${index + 1}`}
              >
                {image.url ? (
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-100 dark:bg-gray-700" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 justify-between">
          <div className="flex gap-2">
            {listing.condition === 'NEW' && (
              <span className="bg-primary-500 text-white text-xs font-medium px-2 py-1 rounded">
                {t('new')}
              </span>
            )}
            {listing.isDemo && (
              <span className="bg-gray-900/80 text-white text-xs px-2 py-1 rounded">
                {t('demo')}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {canContact && !isOwner && (
              <FavoriteButton listingId={listing.id} initialFavorited={listing.isFavorited} size="icon" />
            )}
            {isOwner && (
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2 rounded-full bg-red-500/90 text-white hover:bg-red-600 transition-colors"
                aria-label={t('deleteListing')}
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Meta */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                <span className="font-medium text-gray-900 dark:text-gray-100">{listing.category.nameEn}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {listing.area.nameEn}
                </span>
                {listing.landmark && (
                  <>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {listing.landmark}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {listing.title}
              </h1>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4 flex-wrap">
              <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {listing.priceEtb.toLocaleString()}<span className="text-xl font-normal text-gray-500">{pricePeriodLabel}</span>
              </span>
              {listing.negotiable && (
                <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium rounded-full">
                  {t('negotiable')}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="prose dark:prose-invert max-w-none">
              <h2 className="text-lg font-semibold mb-2">{t('description')}</h2>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{listing.description}</p>
            </div>

            {/* Details */}
            <div className="grid gap-4 md:grid-cols-2 border-t pt-6">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">{t('details')}</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">{t('condition')}</dt>
                    <dd className="font-medium">{getConditionLabel(listing.condition)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">{t('contactPreference')}</dt>
                    <dd className="font-medium">{getContactPrefLabel(listing.contactPref)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">{t('views')}</dt>
                    <dd className="font-medium">{listing.viewCount}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">{t('favorites')}</dt>
                    <dd className="font-medium">{listing._count?.favorites || 0}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">{t('posted')}</dt>
                    <dd className="font-medium">{formatDate(listing.createdAt)}</dd>
                  </div>
                  {listing.publishedAt && (
                    <div className="flex justify-between">
                      <dt className="text-gray-500">{t('published')}</dt>
                      <dd className="font-medium">{formatDate(listing.publishedAt)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-2">{t('seller')}</h3>
                <div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg border">
                  <Avatar className="h-12 w-12">
                    <Avatar.Image src={listing.user.avatarUrl || undefined} alt={listing.user.name || 'User'} />
                    <Avatar.Fallback>{listing.user.name?.[0] || 'U'}</Avatar.Fallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {listing.user.name || t('anonymous')}
                    </p>
                    <p className="text-sm text-gray-500">{t('memberSince', { date: formatDate(listing.user.createdAt) })}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Shield className="h-3.5 w-3.5 text-gray-400" />
                      <span className="text-xs text-gray-500 capitalize">{listing.user.trustTier.toLowerCase().replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Button */}
            {canContact && (
              <div className="border-t pt-6">
                <Button
                  onClick={handleContactSeller}
                  size="lg"
                  className="w-full"
                  rightIcon={<MessageCircle className="h-5 w-5" />}
                >
                  {t('contactSeller')}
                </Button>
              </div>
            )}

            {/* Report Button */}
            {!isOwner && user && (
              <div className="border-t pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowReport(true)}
                  leftIcon={<Flag className="h-4 w-4" />}
                >
                  {t('reportListing')}
                </Button>
              </div>
            )}

            <ReportListing
              listingId={listing.id}
              listingTitle={listing.title}
              open={showReport}
              onOpenChange={setShowReport}
            />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Seller Card */}
              <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('sellerInfo')}</h3>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-14 w-14">
                    <Avatar.Image src={listing.user.avatarUrl || undefined} alt={listing.user.name || 'User'} />
                    <Avatar.Fallback className="text-xl">{listing.user.name?.[0] || 'U'}</Avatar.Fallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{listing.user.name || t('anonymous')}</p>
                    <p className="text-sm text-gray-500">{t('memberSince', { date: formatDate(listing.user.createdAt) })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                  <Shield className="h-4 w-4" />
                  <span className="capitalize">{listing.user.trustTier.toLowerCase().replace('_', ' ')}</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{formatPhoneForDisplay(listing.user.phone)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>{t('prefers', { method: getContactPrefLabel(listing.contactPref) })}</span>
                  </div>
                </div>
              </div>

              {/* Listing Stats */}
              <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('listingStats')}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{listing.viewCount}</p>
                    <p className="text-xs text-gray-500">{t('views')}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{listing._count?.favorites || 0}</p>
                    <p className="text-xs text-gray-500">{t('favorites')}</p>
                  </div>
                </div>
              </div>

              {/* Share */}
              <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">{t('share')}</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Share2 className="h-4 w-4 mr-2" />
                    {t('copyLink')}
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    {t('shareWhatsApp')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Import missing icons
import { Trash2, Share2 } from 'lucide-react';