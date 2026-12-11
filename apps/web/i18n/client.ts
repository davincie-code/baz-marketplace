"use client";

import { useTranslations, useLocale, useFormatter } from "next-intl";

export function useI18n() {
  const t = useTranslations();
  const locale = useLocale();
  const fmt = useFormatter();

  return { t, locale, fmt };
}