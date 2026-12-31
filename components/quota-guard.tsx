"use client";

import type { ReactNode } from "react";
import { useQuota } from "@/lib/quota";
import { useReplacePath } from "@/lib/use-replace-path";

export function QuotaGuard({ children }: { children: ReactNode }) {
  const { ready, completed } = useQuota();
  useReplacePath(ready && !completed ? "/session" : null);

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
