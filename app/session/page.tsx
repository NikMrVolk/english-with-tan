"use client";

import { ScreenShell } from "@/components/screen-shell";
import { useQuota } from "@/lib/quota";
import { STORAGE_KEY, loadState } from "@/lib/storage";
import type { Card, DaySession, Settings, Word } from "@/lib/types";

export default function SessionPage() {
  const { completed, closeQuota } = useQuota();
  const snapshot = loadState();

  const typesReady: [Word | null, Card | null, DaySession | null, Settings] = [
    snapshot.words[0] ?? null,
    snapshot.cards[0] ?? null,
    snapshot.session,
    snapshot.settings,
  ];

  return (
    <ScreenShell title="Сессия">
      <p className="text-zinc-600 dark:text-zinc-400">
        Заглушка волны 0. Пока норма не закрыта, словарь и прогресс недоступны.
      </p>
      <p className="text-sm text-zinc-500">
        Хранилище: {STORAGE_KEY}. Типы подключены: {typesReady.length}.
      </p>
      {completed ? (
        <p className="text-sm">Норма закрыта. Можно открыть словарь и прогресс.</p>
      ) : (
        <button
          type="button"
          onClick={closeQuota}
          className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Закрыть норму
        </button>
      )}
    </ScreenShell>
  );
}
