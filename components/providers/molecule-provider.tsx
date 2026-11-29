"use client";

import type { ReactNode } from "react";
import { I18nProvider } from "@molecule/app-react";
import { createSimpleI18nProvider, setProvider } from "@molecule/app-i18n";
import { setClassMap } from "@molecule/app-ui";
import { classMap } from "@molecule/app-ui-tailwind";

const streakCardI18n = createSimpleI18nProvider("en", [
  {
    code: "en",
    name: "English",
    translations: {
      "habit.currentStreak": "day streak",
      "habit.bestStreak": "best",
      "habit.total": "total",
    },
  },
]);

setProvider(streakCardI18n);
setClassMap(classMap);

export function MoleculeProviders({ children }: { children: ReactNode }) {
  return <I18nProvider provider={streakCardI18n}>{children}</I18nProvider>;
}
