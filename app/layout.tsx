import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LearnEGate } from "@/components/learn-e-gate";
import { LearnEStoreProvider } from "@/lib/learn-e-store";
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
  description: "Локальный прототип курсов и карточек английского",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LearnEStoreProvider>
          <LearnEGate>{children}</LearnEGate>
        </LearnEStoreProvider>
      </body>
    </html>
  );
}
