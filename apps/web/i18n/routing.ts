import { createSharedPathnamesNavigation } from "next-intl/navigation";

export const locales = ["en", "am"] as const;
export const localePrefix = "always" as const;
export const defaultLocale = "en" as const;

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createSharedPathnamesNavigation({ locales, localePrefix });