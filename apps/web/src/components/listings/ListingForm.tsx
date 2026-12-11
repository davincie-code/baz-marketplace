/**
 * Listing Form Component
 * Create/Edit listing with React Hook Form + Zod validation
 */

'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUploadDropzone } from './ImageUploadDropzone';
import { categoriesApi, areasApi, listingsApi, type Listing } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

const PRICE_PERIODS = [
  { value: 'NONE', label: 'One-time' },
  { value: 'DAY', label: '/day' },
  { value: 'MONTH', label: '/month' },
] as const;

const CONDITIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'USED', label: 'Used' },
] as const;

const CONTACT_PREFS = [
  { value: 'CALL', label: 'Call' },
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'TELEGRAM', label: 'Telegram' },
] as const;

const listingSchema = z.object({
  categorySlug: z.string().min(1, 'Category is required'),
  areaSlug: z.string().min(1, 'Area is required'),
  title: z.string().min(5, 'Title must be at least 5 characters').max(70, 'Title cannot exceed 70 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000, 'Description cannot exceed 2000 characters'),
  priceEtb: z.coerce.number().int().min(0, 'Price must be 0 or more'),
  pricePeriod: z.enum(['NONE', 'DAY', 'MONTH']).default('NONE'),
  negotiable: z.boolean().default(false),
  condition: z.enum(['NEW', 'USED']).default('USED'),
  contactPref: z.enum(['CALL', 'WHATSAPP', 'TELEGRAM']).default('CALL'),
  landmark: z.string().max(100).optional(),
});

type ListingFormData = z.infer<typeof listingSchema>;

interface ListingFormProps {
  initialData?: Listing;
  onSuccess?: () => void;
}

export function ListingForm({ initialData, onSuccess }: ListingFormProps) {
  const t = useTranslations('listings.form');
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const isEditing = !!initialData;
  const listingId = params.id as string | undefined;

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      categorySlug: initialData?.category.slug || '',
      areaSlug: initialData?.area.slug || '',
      title: initialData?.title || '',
      description: initialData?.description || '',
      priceEtb: initialData?.priceEtb || 0,
      pricePeriod: initialData?.pricePeriod || 'NONE',
      negotiable: initialData?.negotiable || false,
      condition: initialData?.condition || 'USED',
      contactPref: initialData?.contactPref || 'CALL',
      landmark: initialData?.landmark || '',
    },
  });

  const [categories, setCategories] = React.useState<Array<{ slug: string; nameEn: string; nameAm: string; icon: string }>>([]);
  const [areas, setAreas] = React.useState<Array<{ slug: string; nameEn: string; nameAm: string; kind: string; parentId?: string }>>([]);
  const [subCities, setSubCities] = React.useState<Array<{ slug: string; nameEn: string; nameAm: string }>>([]);
  const [neighbourhoods, setNeighbourhoods] = React.useState<Array<{ slug: string; nameEn: string; nameAm: string; parentId: string }>>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [images, setImages] = React.useState<Array<{ key: string; width?: number; height?: number; url?: string }>>(
    initialData?.images?.map(img => ({ key: img.key, width: img.width, height: img.height, url: img.url })) || []
  );

  React.useEffect(() => {
    loadCategories();
    loadAreas();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await categoriesApi.getAll();
      setCategories(res.categories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadAreas = async () => {
    try {
      const res = await areasApi.getAll();
      const allAreas = res.areas;
      setAreas(allAreas);
      setSubCities(allAreas.filter(a => a.kind === 'SUBCITY'));
      setNeighbourhoods(allAreas.filter(a => a.kind === 'NEIGHBOURHOOD'));
    } catch (error) {
      console.error('Failed to load areas:', error);
    }
  };

  const getNeighbourhoodsForSubcity = (subcitySlug: string) => {
    // Use slug as the identifier since areas don't have numeric IDs
    return neighbourhoods.filter(n => n.parentId === subcitySlug);
  };

  const handleImagesChange = (newImages: Array<{ key: string; width?: number; height?: number; url?: string }>) => {
    setImages(newImages);
  };

  const onSubmit = async (data: ListingFormData) => {
    if (!user) {
      toast({ title: t('authRequired'), variant: 'destructive' });
      return;
    }

    if (images.length === 0) {
      toast({ title: t('atLeastOneImage'), variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      // Step 1: Get presigned URLs
      const files = images.map(img => ({
        contentType: 'image/jpeg', // We'll detect from file in real implementation
        size: 1024 * 1024, // placeholder
        checksum: '',
      }));

      const presignRes = await listingsApi.getPresignUrls(
        isEditing ? listingId! : '',
        files
      );

      // Step 2: Upload images to S3 (in real implementation, upload directly from browser)
      // For now, we'll simulate with the keys we already have
      const uploadedImages = images.map((img, index) => ({
        key: presignRes.uploadUrls[index]?.key || img.key,
        width: img.width,
        height: img.height,
      }));

      // Step 3: Confirm images
      await listingsApi.confirmImages(
        isEditing ? listingId! : '',
        uploadedImages
      );

      // Step 4: Create/Update listing
      const listingData = {
        ...data,
        imageKeys: uploadedImages.map(img => img.key),
      };

      if (isEditing) {
        await listingsApi.update(listingId!, listingData);
        toast({ title: t('listingUpdated') });
      } else {
        const res = await listingsApi.create(listingData);
        toast({ title: t('listingCreated') });
        router.push(`/listings/${res.listing.slug}`);
        onSuccess?.();
        return;
      }

      router.push(`/listings/${listingId}`);
      onSuccess?.();
    } catch (error: any) {
      console.error('Submit error:', error);
      toast({
        title: error.message || t('submitError'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Category */}
        <div>
          <Label htmlFor="categorySlug">{t('category')}</Label>
          <Select
            value={form.watch('categorySlug')}
            onValueChange={(value) => form.setValue('categorySlug', value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('selectCategory')} />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat.slug} value={cat.slug}>
                  {cat.nameEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.categorySlug && (
            <p className="mt-1 text-sm text-red-500">{form.formState.errors.categorySlug.message}</p>
          )}
        </div>

        {/* Area - Subcity + Neighbourhood */}
        <div>
          <Label htmlFor="areaSlug">{t('area')}</Label>
          <Select
            value={form.watch('areaSlug')}
            onValueChange={(value) => {
              form.setValue('areaSlug', value);
              // If subcity selected, show neighbourhoods
            }}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('selectArea')} />
            </SelectTrigger>
            <SelectContent>
              {subCities.map(subcity => (
                <SelectItem key={subcity.slug} value={subcity.slug}>
                  {subcity.nameEn}
                </SelectItem>
              ))}
              {neighbourhoods.map(nb => (
                <SelectItem key={nb.slug} value={nb.slug} className="pl-8">
                  — {nb.nameEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.areaSlug && (
            <p className="mt-1 text-sm text-red-500">{form.formState.errors.areaSlug.message}</p>
          )}
        </div>
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title">{t('title')}</Label>
        <Input
          id="title"
          {...form.register('title')}
          placeholder={t('titlePlaceholder')}
          maxLength={70}
          error={!!form.formState.errors.title}
        />
        {form.formState.errors.title && (
          <p className="mt-1 text-sm text-red-500">{form.formState.errors.title.message}</p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          {form.watch('title').length}/70
        </p>
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">{t('description')}</Label>
        <Textarea
          id="description"
          {...form.register('description')}
          placeholder={t('descriptionPlaceholder')}
          rows={6}
          maxLength={2000}
          error={!!form.formState.errors.description}
        />
        {form.formState.errors.description && (
          <p className="mt-1 text-sm text-red-500">{form.formState.errors.description.message}</p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          {form.watch('description').length}/2000
        </p>
      </div>

      {/* Price */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <Label htmlFor="priceEtb">{t('price')} (ETB)</Label>
          <Input
            id="priceEtb"
            type="number"
            {...form.register('priceEtb')}
            placeholder={t('pricePlaceholder')}
            min={0}
            step={1}
            error={!!form.formState.errors.priceEtb}
          />
          {form.formState.errors.priceEtb && (
            <p className="mt-1 text-sm text-red-500">{form.formState.errors.priceEtb.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="pricePeriod">{t('pricePeriod')}</Label>
          <Select value={form.watch('pricePeriod')} onValueChange={(value) => form.setValue('pricePeriod', value as 'NONE' | 'DAY' | 'MONTH')}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('selectPeriod')} />
            </SelectTrigger>
            <SelectContent>
              {PRICE_PERIODS.map(p => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Condition, Negotiable, Contact Preference */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="condition">{t('condition')}</Label>
          <Select value={form.watch('condition')} onValueChange={(value) => form.setValue('condition', value as 'NEW' | 'USED')}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('selectCondition')} />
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

        <div>
          <Label htmlFor="contactPref">{t('contactPreference')}</Label>
          <Select value={form.watch('contactPref')} onValueChange={(value) => form.setValue('contactPref', value as 'CALL' | 'WHATSAPP' | 'TELEGRAM')}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('selectContactPref')} />
            </SelectTrigger>
            <SelectContent>
              {CONTACT_PREFS.map(c => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              {...form.register('negotiable')}
              className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-sm">{t('negotiable')}</span>
          </label>
        </div>
      </div>

      {/* Landmark */}
      <div>
        <Label htmlFor="landmark">{t('landmark')}</Label>
        <Input
          id="landmark"
          {...form.register('landmark')}
          placeholder={t('landmarkPlaceholder')}
          maxLength={100}
        />
        <p className="mt-1 text-sm text-muted-foreground">{t('landmarkHelp')}</p>
      </div>

      {/* Image Upload */}
      <div>
        <Label>{t('images')}</Label>
        <ImageUploadDropzone
          images={images}
          onChange={handleImagesChange}
          maxImages={8}
        />
        <p className="mt-1 text-sm text-muted-foreground">
          {t('imagesHelp', { count: images.length })}
        </p>
      </div>

      {/* Submit Buttons */}
      <div className="flex justify-end space-x-4 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          {t('cancel')}
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? t('saving') : (isEditing ? t('updateListing') : t('createListing'))}
        </Button>
      </div>
    </form>
  );
}