"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useQuota } from "@/lib/quota";

const LINKS = [
  { href: "/session", label: "Сессия" },
  { href: "/dictionary", label: "Словарь" },
  { href: "/progress", label: "Прогресс" },
] as const;

function AppNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { ready, completed } = useQuota();
  const query = searchParams.toString();
  const suffix = query ? `?${query}` : "";

  return (
    <nav className="flex flex-wrap gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
      {LINKS.map((link) => {
        const locked = (!ready || !completed) && link.href !== "/session";
        const active = pathname === link.href;
        const className = [
          "rounded-md px-3 py-1.5 text-sm",
          active
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100",
          locked ? "cursor-not-allowed opacity-50" : "",
        ].join(" ");

        if (locked) {
          return (
            <span
              key={link.href}
              className={className}
              aria-disabled="true"
              data-testid={`nav-${link.href.slice(1)}-locked`}
            >
              {link.label}
            </span>
          );
        }

        return (
          <Link
            key={link.href}
            href={`${link.href}${suffix}`}
            className={className}
            data-testid={`nav-${link.href.slice(1)}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppNav() {
  return (
    <Suspense
      fallback={
        <nav className="flex flex-wrap gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800" />
      }
    >
      <AppNavLinks />
    </Suspense>
  );
}
