import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LearnEGate } from "@/components/learn-e-gate";
import { Document } from "@/components/ui";
import { LearnEStoreProvider } from "@/lib/learn-e-store";
import "./globals.css";
import "./onboarding/onboarding.css";
import "./survey/survey.css";
import "./home/home.css";
import "./courses/courses.css";
import "./mistakes/mistakes.css";
import "./profile/profile.css";
import "../components/auth-screen.css";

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
    <Document
      lang="ru"
      fontClassName={`${geistSans.variable} ${geistMono.variable}`}
    >
      <LearnEStoreProvider>
        <LearnEGate>{children}</LearnEGate>
      </LearnEStoreProvider>
    </Document>
  );
}
