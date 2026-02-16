"use client";

import { useLocale } from "./LocaleProvider";
import { CATEGORIES_ZH } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/types";

interface CategoryNameProps {
  slug: string;
  fallback?: string;
}

/** 根据当前语言显示分类名称 */
export function CategoryName({ slug, fallback }: CategoryNameProps) {
  const { locale } = useLocale();
  if (locale === "zh") {
    return <>{CATEGORIES_ZH[slug] || fallback || CATEGORIES[slug] || slug}</>;
  }
  return <>{CATEGORIES[slug] || fallback || slug}</>;
}
