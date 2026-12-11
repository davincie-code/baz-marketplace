/**
 * Report Listing Component
 * Modal for reporting a listing
 */

'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { X, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { listingsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

const REPORT_REASONS = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'SCAM', label: 'Scam/Fraud' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate Content' },
  { value: 'WRONG_CATEGORY', label: 'Wrong Category' },
  { value: 'MISLEADING', label: 'Misleading Information' },
  { value: 'SOLD', label: 'Already Sold' },
  { value: 'OTHER', label: 'Other' },
] as const;

interface ReportListingProps {
  listingId: string;
  listingTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ReportListing({ listingId, listingTitle, open, onOpenChange, onSuccess }: ReportListingProps) {
  const t = useTranslations('listings.report');
  const { user } = useAuth();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({ title: t('loginRequired'), variant: 'destructive' });
      return;
    }

    if (!reason) {
      toast({ title: t('selectReason'), variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);

    try {
      await listingsApi.report(listingId, reason, note || undefined);
      toast({ title: t('reportSubmitted') });
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: error.message || t('error'),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setReason('');
    setNote('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-red-500" />
            {t('reportListing')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t('reportDescription', { title: listingTitle })}
          </p>

          <div>
            <Label htmlFor="reason">{t('reason')}</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder={t('selectReason')} />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="note">{t('additionalDetails')}</Label>
            <Textarea
              id="note"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={t('notePlaceholder')}
              rows={4}
              maxLength={500}
            />
            <p className="mt-1 text-sm text-gray-500">{note.length}/500</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { resetForm(); onOpenChange(false); }}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t('submitting') : t('submitReport')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}