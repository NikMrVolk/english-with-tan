import type { ReactNode } from "react";

export function Document({
  lang,
  fontClassName,
  children,
}: {
  lang: string;
  fontClassName: string;
  children: ReactNode;
}) {
  return (
    <html lang={lang} className={`${fontClassName} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
