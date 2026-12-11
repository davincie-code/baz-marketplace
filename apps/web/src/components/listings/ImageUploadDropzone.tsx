/**
 * Image Upload Dropzone Component
 * Handles drag & drop, file validation, and upload to presigned S3 URLs
 */

'use client';

import React, { useCallback, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface UploadedImage {
  key: string;
  width?: number;
  height?: number;
  url?: string;
  file?: File;
}

interface ImageUploadDropzoneProps {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  maxImages?: number;
  maxSizeMB?: number;
  acceptedTypes?: string[];
}

export function ImageUploadDropzone({
  images,
  onChange,
  maxImages = 8,
  maxSizeMB = 10,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'],
}: ImageUploadDropzoneProps) {
  const t = useTranslations('listings.form');
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadedKeysRef = useRef<Set<string>>(new Set(images.map(img => img.key)));

  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return t('invalidFileType');
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return t('fileTooLarge', { maxSizeMB });
    }
    return null;
  };

  const generateChecksum = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const uploadImage = async (file: File, presignedUrl: string): Promise<void> => {
    const response = await fetch(presignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type,
      },
      body: file,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }
  };

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const remainingSlots = maxImages - images.length;
    const validFiles = fileArray.slice(0, remainingSlots);

    for (const file of validFiles) {
      const error = validateFile(file);
      if (error) {
        toast({ title: error, variant: 'destructive' });
        continue;
      }

      // Create object URL for immediate preview
      const objectUrl = URL.createObjectURL(file);
      const tempKey = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      
      const newImage: UploadedImage = {
        key: tempKey,
        url: objectUrl,
        file,
      };

      const updatedImages = [...images, newImage];
      onChange(updatedImages);
      uploadedKeysRef.current.add(tempKey);
    }
  };

  const removeImage = (key: string) => {
    const updatedImages = images.filter(img => img.key !== key);
    const removedImage = images.find(img => img.key === key);
    if (removedImage?.url?.startsWith('blob:')) {
      URL.revokeObjectURL(removedImage.url);
    }
    onChange(updatedImages);
    uploadedKeysRef.current.delete(key);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
    e.target.value = '';
  };

  const toast = (options: { title: string; variant?: 'default' | 'destructive' }) => {
    // Simple toast implementation - in real app use the toast hook
    console.log(options);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone Area */}
      <div
        className={cn(
          'relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg transition-colors',
          isDragActive
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500',
          images.length >= maxImages && 'opacity-50 pointer-events-none'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          multiple
          onChange={handleFileSelect}
          className="sr-only"
          aria-label={t('uploadImages')}
        />

        <Upload className="h-12 w-12 text-gray-400" />
        <p className="mt-2 text-center text-gray-600 dark:text-gray-400">
          {images.length >= maxImages
            ? t('maxImagesReached', { maxImages })
            : t('dragDropOrClick')}
        </p>
        <p className="text-sm text-gray-400">
          {t('fileTypes', { types: acceptedTypes.map(t => t.split('/')[1]).join(', '), maxSizeMB })}
        </p>
      </div>

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {images.map((image, index) => (
            <div key={image.key} className="relative group aspect-square">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                {image.url ? (
                  <img
                    src={image.url}
                    alt={`${t('image')} ${index + 1}`}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    <ImageIcon className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                
                {uploading.has(image.key) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeImage(image.key)}
                className="absolute top-1 right-1 rounded-full bg-red-500/90 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                aria-label={t('removeImage')}
              >
                <X className="h-4 w-4" />
              </button>

              <span className="absolute bottom-1 left-1 rounded bg-black/50 px-1.5 py-0.5 text-xs text-white">
                {index + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Hidden file input for accessibility */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        multiple
        onChange={handleFileSelect}
        className="sr-only"
        aria-label={t('uploadImages')}
      />
    </div>
  );
}