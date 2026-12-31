import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { DeckResultScreen } from "./(components)/deck-result-screen";
import "../../cards.css";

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
