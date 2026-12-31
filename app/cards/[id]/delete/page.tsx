import { Suspense } from "react";
import { DeleteDeckScreen } from "./(components)/delete-deck-screen";
import "../../cards.css";

export default function DeleteDeckPage({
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
      <DeleteDeckScreen params={params} />
    </Suspense>
  );
}
