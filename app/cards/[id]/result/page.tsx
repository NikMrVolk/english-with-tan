import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { Scope } from "@/components/ui/scope";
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
