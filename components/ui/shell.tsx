import type { ReactNode } from "react";

export function Shell({ children }: { children: ReactNode }) {
  return <div className="app-shell">{children}</div>;
}

export function Sidebar({
  testId,
  children,
}: {
  testId?: string;
  children: ReactNode;
}) {
  return (
    <aside className="app-sidebar" data-testid={testId}>
      {children}
    </aside>
  );
}

export function Main({ children }: { children: ReactNode }) {
  return <div className="app-main">{children}</div>;
}

export function Nav({
  look,
  testId,
  children,
}: {
  look: "sidebar" | "bottom";
  testId?: string;
  children: ReactNode;
}) {
  return (
    <nav
      className={look === "bottom" ? "app-bottom-nav" : "sidebar-nav"}
      data-testid={testId}
    >
      {children}
    </nav>
  );
}
