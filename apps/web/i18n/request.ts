import { createServerCaller } from "next-intl/server";
import { locales, localePrefix, defaultLocale } from "./routing";

export const { getMessages, getLocale, getTranslations, getFormatter } =
  createServerCaller({ locales, localePrefix, defaultLocale });