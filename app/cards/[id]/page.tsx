import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { DeckScreen } from "./(components)/deck-screen";
import "../cards.css";

export default function DeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <DeckScreen params={params} />
    </Suspense>
  );
}
