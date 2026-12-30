import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";

export default function MistakesPage() {
  return (
    <AppShell>
      <div className="page-stack" data-testid="mistakes-screen">
        <h1 className="page-title">Ошибки</h1>
        <EmptyState
          title="Ошибок пока нет"
          text="Когда появятся ответы, неверные попадут сюда. Повтор в этой волне ещё не включён."
        />
      </div>
    </AppShell>
  );
}
