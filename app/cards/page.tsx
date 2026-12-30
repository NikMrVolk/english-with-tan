import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";

export default function CardsPage() {
  return (
    <AppShell>
      <div className="page-stack" data-testid="cards-screen">
        <h1 className="page-title">Карточки</h1>
        <EmptyState
          title="Наборов пока нет"
          text="Готовые колоды и свои наборы появятся позже. Сейчас раздел пустой."
        />
      </div>
    </AppShell>
  );
}
