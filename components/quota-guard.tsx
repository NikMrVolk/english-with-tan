"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuota } from "@/lib/quota";

export function QuotaGuard({ children }: { children: ReactNode }) {
  const { completed } = useQuota();
  const router = useRouter();

  useEffect(() => {
    if (!completed) {
      router.replace("/session");
    }
  }, [completed, router]);

  if (!completed) {
    return (
      <p className="p-6 text-sm text-zinc-600 dark:text-zinc-400">
        Норма ещё не закрыта. Возвращаем на сессию.
      </p>
    );
  }

  return children;
}
