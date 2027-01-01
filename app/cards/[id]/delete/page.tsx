import { Suspense } from "react";
import { Loading, Scope } from "@/components/ui";
import { DeleteDeckScreen } from "./(components)/delete-deck-screen";

export default function DeleteDeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Scope look="cards">
      <Suspense fallback={<Loading />}>
        <DeleteDeckScreen params={params} />
      </Suspense>
    </Scope>
  );
}
