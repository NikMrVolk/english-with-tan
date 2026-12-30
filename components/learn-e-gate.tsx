"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { requiredPath } from "@/lib/learn-e-gate";
import { useLearnEStore } from "@/lib/learn-e-store";

export function LearnEGate({ children }: { children: ReactNode }) {
  const { ready, state } = useLearnEStore();
  const pathname = usePathname();
  const router = useRouter();
  const redirectTo = ready ? requiredPath(state, pathname) : null;

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  if (!ready || redirectTo) {
    return (
      <div className="learn-loading" data-testid="learn-loading">
        Загружаем Learn E.
      </div>
    );
  }

  return children;
}
