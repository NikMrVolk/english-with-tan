import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { IntlProviderHost } from "@/components/intl-provider";
import { LearnEGate } from "@/components/learn-e-gate";
import { Document } from "@/components/ui/document";
import { LearnEStoreProvider } from "@/lib/learn-e-store";
import ruMessages from "@/messages/ru.json";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Learn E",
  description: ruMessages["meta.description"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <Document
      lang="ru"
      fontClassName={`${geistSans.variable} ${geistMono.variable}`}
    >
      <IntlProviderHost locale="ru" messages={ruMessages}>
        <LearnEStoreProvider>
          <LearnEGate>{children}</LearnEGate>
        </LearnEStoreProvider>
      </IntlProviderHost>
    </Document>
  );
}
