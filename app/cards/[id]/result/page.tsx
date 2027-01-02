import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { DeckResultScreen } from "./(components)/deck-result-screen";

export default function DeckResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <DeckResultScreen params={params} />
    </Suspense>
  );
}
