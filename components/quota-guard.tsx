"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuota } from "@/lib/quota";

export function QuotaGuard({ children }: { children: ReactNode }) {
  const { ready, completed } = useQuota();
  const router = useRouter();

  useEffect(() => {
    if (ready && !completed) {
      router.replace(`/session${window.location.search}`);
    }
  }, [ready, completed, router]);

  if (!ready) {
    return (
      <p className="p-6 text-sm text-zinc-600 dark:text-zinc-400">
        Загружаем норму дня.
      </p>
    );
  }

  if (!completed) {
    return (
      <p className="p-6 text-sm text-zinc-600 dark:text-zinc-400">
        Норма ещё не закрыта. Возвращаем на сессию.
      </p>
    );
  }

  return children;
}
