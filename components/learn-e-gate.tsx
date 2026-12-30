"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { requiredPath } from "@/lib/learn-e-gate";
import { useLearnEStore } from "@/lib/learn-e-store";
import { useReplacePath } from "@/lib/use-replace-path";

function LearnELoading() {
  return (
    <div className="learn-loading" data-testid="learn-loading">
      Загружаем Learn E.
    </div>
  );
}

function LearnEGateInner({ children }: { children: ReactNode }) {
  const { ready, state } = useLearnEStore();
  const pathname = usePathname();
  const redirectTo = ready ? requiredPath(state, pathname) : null;
  const blocked = !ready || Boolean(redirectTo);

  useReplacePath(redirectTo);

  return (
    <>
      {blocked ? <LearnELoading /> : null}
      <div hidden={blocked}>{children}</div>
    </>
  );
}

export function LearnEGate({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <LearnELoading />
          <div hidden>{children}</div>
        </>
      }
    >
      <LearnEGateInner>{children}</LearnEGateInner>
    </Suspense>
  );
}
