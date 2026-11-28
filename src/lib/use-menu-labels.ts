"use client";

import { useCallback, useEffect, useState } from "react";
import { translateArabicToEnglish } from "@/lib/services/auto-translate";

type Label = { ar?: string; en?: string } | undefined;
const arabic = /\p{Script=Arabic}/u;

function needsTranslation(label: Label): label is { ar: string; en?: string } {
  return Boolean(label?.ar && arabic.test(label.ar) && (!label.en?.trim() || arabic.test(label.en)));
}

export function useMenuLabels(locale: "ar" | "en", labels: Label[]) {
  const [resolved, setResolved] = useState<Record<string, string>>({});
  const request = locale === "en"
    ? JSON.stringify([...new Set(labels.filter(needsTranslation).map((label) => label.ar.trim()))].sort())
    : "[]";

  useEffect(() => {
    let active = true;
    const sources: string[] = JSON.parse(request);
    for (const source of sources) {
      void translateArabicToEnglish(source).then((english) => {
        if (active && english !== source && !arabic.test(english)) {
          setResolved((previous) => previous[source] === english ? previous : { ...previous, [source]: english });
        }
      });
    }
    return () => { active = false; };
  }, [request]);

  return useCallback((label: Label): string => {
    if (!label) return "";
    if (locale === "ar") return label.ar || label.en || "";
    if (needsTranslation(label)) return resolved[label.ar.trim()] || label.ar || "";
    return label.en || label.ar || "";
  }, [locale, resolved]);
}
