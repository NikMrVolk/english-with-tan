import { QuotaGuard } from "@/components/quota-guard";
import { ScreenShell } from "@/components/screen-shell";
import { STORAGE_KEY } from "@/lib/storage";
import type { Card, DaySession } from "@/lib/types";

export default function ProgressPage() {
  const cards: Card[] = [];
  const session: DaySession | null = null;

  return (
    <QuotaGuard>
      <ScreenShell title="Прогресс">
        <p className="text-zinc-600 dark:text-zinc-400">
          Заглушка волны 0. Счётчики нормы и состояний появятся позже.
        </p>
        <p className="text-sm text-zinc-500">
          Карточек: {cards.length}. Сессия: {session ? "есть" : "нет"}. Ключ:{" "}
          {STORAGE_KEY}.
        </p>
      </ScreenShell>
    </QuotaGuard>
  );
}
