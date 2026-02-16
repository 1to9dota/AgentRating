"use client";

import { useLocale } from "./LocaleProvider";
import { t, TranslationKey } from "@/lib/i18n";

interface TProps {
  k: TranslationKey;
  params?: Record<string, string | number>;
}

/** 客户端翻译组件：根据当前 locale 渲染翻译后的文本 */
export function T({ k, params }: TProps) {
  const { locale } = useLocale();
  return <>{t(locale, k, params)}</>;
}
