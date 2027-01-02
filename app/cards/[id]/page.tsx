import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { DeckScreen } from "./(components)/deck-screen";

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
