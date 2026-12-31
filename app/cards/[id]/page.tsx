import { Suspense } from "react";
import { DeckScreen } from "./(components)/deck-screen";
import "../cards.css";

export default function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="learn-loading" data-testid="learn-loading">
          Загружаем Learn E.
        </div>
      }
    >
      <DeckScreen params={params} />
    </Suspense>
  );
}
