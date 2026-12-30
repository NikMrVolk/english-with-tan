"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { requiredPath } from "@/lib/learn-e-gate";
import { useLearnEStore } from "@/lib/learn-e-store";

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
  const router = useRouter();
  const redirectTo = ready ? requiredPath(state, pathname) : null;
  const blocked = !ready || Boolean(redirectTo);

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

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
