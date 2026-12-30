"use client";

import { QuotaGuard } from "@/components/quota-guard";
import { ScreenShell } from "@/components/screen-shell";
import { useAppStore } from "@/lib/app-store";

export default function ProgressPage() {
  const { ready, progress } = useAppStore();

  return (
    <QuotaGuard>
      <ScreenShell title="Прогресс">
        {!ready ? (
          <p className="text-sm text-zinc-500">Загружаем прогресс.</p>
        ) : (
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-zinc-500">Норма сегодня</dt>
              <dd data-testid="progress-quota">
                {progress.quotaClosed ? "закрыта" : "не закрыта"}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Верно сегодня</dt>
              <dd data-testid="progress-correct-today">{progress.correctToday}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Долг</dt>
              <dd data-testid="progress-debt">{progress.debt}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Новые</dt>
              <dd data-testid="progress-new">{progress.newCount}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Учатся</dt>
              <dd data-testid="progress-learning">{progress.learningCount}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">На повторении</dt>
              <dd data-testid="progress-review">{progress.reviewCount}</dd>
            </div>
          </dl>
        )}
      </ScreenShell>
    </QuotaGuard>
  );
}
