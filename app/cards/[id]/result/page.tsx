import { Suspense } from "react";
import { DeckResultScreen } from "./(components)/deck-result-screen";
import "../../cards.css";

export default function DeckResultPage({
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
      <DeckResultScreen params={params} />
    </Suspense>
  );
}
