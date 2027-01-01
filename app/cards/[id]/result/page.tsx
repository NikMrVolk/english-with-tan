import { Suspense } from "react";
import { Loading, Scope } from "@/components/ui";
import { DeckResultScreen } from "./(components)/deck-result-screen";

export default function DeckResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Scope look="cards">
      <Suspense fallback={<Loading />}>
        <DeckResultScreen params={params} />
      </Suspense>
    </Scope>
  );
}
