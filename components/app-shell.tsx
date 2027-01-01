"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { FormattedMessage } from "react-intl";
import { AppLink } from "@/components/ui/app-link";
import { Loading } from "@/components/ui/loading";
import { Main } from "@/components/ui/main";
import { Nav } from "@/components/ui/nav";
import { Shell } from "@/components/ui/shell";
import { Sidebar } from "@/components/ui/sidebar";
import { Typography } from "@/components/ui/typography";

const LINKS = [
  { href: "/home", labelId: "nav.home", icon: "home" },
  { href: "/courses", labelId: "nav.courses", icon: "courses" },
  { href: "/cards", labelId: "nav.cards", icon: "cards" },
  { href: "/mistakes", labelId: "nav.mistakes", icon: "mistakes" },
  { href: "/profile", labelId: "nav.profile", icon: "profile" },
] as const;

function hidesBottomNav(pathname: string) {
  if (/^\/courses\/[^/]+\/lessons\/[^/]+/.test(pathname)) {
    return true;
  }
  if (pathname === "/cards/new") {
    return true;
  }
  if (/^\/cards\/[^/]+$/.test(pathname)) {
    return true;
  }
  if (/^\/cards\/[^/]+\/(result|delete)$/.test(pathname)) {
    return true;
  }
  return false;
}

function NavIcon({ name }: { name: (typeof LINKS)[number]["icon"] }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 11.5 12 5l8 6.5" />
        <path d="M7 10.5V19h10v-8.5" />
      </svg>
    );
  }
  if (name === "courses") {
    return (
      <svg {...common}>
        <path d="M5 6.5h14v11H5z" />
        <path d="M8 10h8M8 13.5h5" />
      </svg>
    );
  }
  if (name === "cards") {
    return (
      <svg {...common}>
        <rect x="6" y="5" width="12" height="14" rx="2" />
        <path d="M9 9h6M9 12.5h4" />
      </svg>
    );
  }
  if (name === "mistakes") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v5" />
        <path d="M12 16.2h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="9" r="3" />
      <path d="M6.5 18.5c1.2-2.4 3.1-3.5 5.5-3.5s4.3 1.1 5.5 3.5" />
    </svg>
  );
}

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideBottom = hidesBottomNav(pathname);

  return (
    <Shell focus={hideBottom}>
      <Sidebar testId="nav-desktop">
        <Typography variant="brand">Learn E</Typography>
        <Nav look="sidebar">
          {LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <AppLink
                key={link.href}
                href={link.href}
                variant="nav"
                navPlace="sidebar"
                active={active}
                testId={`nav-${link.href.slice(1)}`}
              >
                <NavIcon name={link.icon} />
                <FormattedMessage id={link.labelId} />
              </AppLink>
            );
          })}
        </Nav>
      </Sidebar>
      <Main>{children}</Main>
      {hideBottom ? null : (
        <Nav look="bottom" testId="nav-mobile">
          {LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <AppLink
                key={link.href}
                href={link.href}
                variant="nav"
                navPlace="bottom"
                active={active}
                testId={`nav-mobile-${link.href.slice(1)}`}
              >
                <NavIcon name={link.icon} />
                <span>
                  <FormattedMessage id={link.labelId} />
                </span>
              </AppLink>
            );
          })}
        </Nav>
      )}
    </Shell>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
