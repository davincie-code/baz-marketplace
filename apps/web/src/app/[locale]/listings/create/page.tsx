/**
 * Create Listing Page
 */

'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ListingForm } from '@/components/listings/ListingForm';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/hooks/useAuthModal';

export default function CreateListingPage() {
  const t = useTranslations('listings.create');
  const router = useRouter();
  const { user } = useAuth();
  const { openAuthModal } = useAuthModal();

  // Check if user can create listings
  const canCreate = user && ['PHONE_VERIFIED', 'ACTIVE_SELLER', 'ID_VERIFIED'].includes(user.trustTier);

  if (!user) {
    // Redirect to login with resume action
    React.useEffect(() => {
      openAuthModal('POST_AD');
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

  if (!canCreate) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg border p-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {t('verifyPhoneRequired')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {t('verifyPhoneDescription')}
            </p>
            <button
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              <Phone className="h-5 w-5" />
              {t('verifyPhone')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSuccess = () => {
    router.push('/my-listings');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{t('createListing')}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{t('createListingDescription')}</p>
        </div>
        <ListingForm onSuccess={handleSuccess} />
      </div>
    </div>
  );
}

import { Phone } from 'lucide-react';