import { Suspense } from "react";
import { Loading, Scope } from "@/components/ui";
import { DeckScreen } from "./(components)/deck-screen";

export default function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Scope look="cards">
      <Suspense fallback={<Loading />}>
        <DeckScreen params={params} />
      </Suspense>
    </Scope>
  );
}
