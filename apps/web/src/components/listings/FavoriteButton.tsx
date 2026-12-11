/**
 * Favorite Button Component
 * Toggle favorite status for a listing
 */

'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { listingsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

interface FavoriteButtonProps {
  listingId: string;
  initialFavorited?: boolean;
  size?: 'default' | 'sm' | 'icon';
  className?: string;
  onChange?: (isFavorited: boolean) => void;
}

export function FavoriteButton({
  listingId,
  initialFavorited = false,
  size = 'default',
  className,
  onChange,
}: FavoriteButtonProps) {
  const t = useTranslations('listings.favorite');
  const { user } = useAuth();
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({ title: t('loginRequired'), variant: 'destructive' });
      return;
    }

    if (isLoading) return;

    const previousState = isFavorited;
    setIsFavorited(!isFavorited);
    setIsLoading(true);

    try {
      const res = await listingsApi.toggleFavorite(listingId);
      setIsFavorited(res.isFavorited);
      onChange?.(res.isFavorited);
      
      toast({
        title: res.isFavorited ? t('addedToFavorites') : t('removedFromFavorites'),
      });
    } catch (error: any) {
      setIsFavorited(previousState);
      toast({
        title: error.message || t('error'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const iconSize = size === 'icon' ? 'h-5 w-5' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const buttonSize = size === 'icon' ? 'p-2' : size === 'sm' ? 'p-1.5' : 'p-2';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading || !user}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        isFavorited
          ? 'bg-red-500 text-white hover:bg-red-600'
          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700',
        buttonSize,
        className
      )}
      aria-label={isFavorited ? t('removeFromFavorites') : t('addToFavorites')}
      aria-pressed={isFavorited}
    >
      <Heart
        className={cn(
          iconSize,
          isFavorited ? 'fill-current' : ''
        )}
        strokeWidth={isFavorited ? 0 : 2}
      />
      {size !== 'icon' && (
        <span className="ml-1.5 text-sm font-medium">
          {isFavorited ? t('favorited') : t('favorite')}
        </span>
      )}
    </button>
  );
}