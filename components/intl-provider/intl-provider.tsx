"use client";

import type { ReactNode } from "react";
import { IntlProvider } from "react-intl";

export function IntlProviderHost({
  locale,
  messages,
  children,
}: {
  locale: string;
  messages: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <IntlProvider locale={locale} defaultLocale={locale} messages={messages}>
      {children}
    </IntlProvider>
  );
}
