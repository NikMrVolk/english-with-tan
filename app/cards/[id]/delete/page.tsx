import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { DeleteDeckScreen } from "./(components)/delete-deck-screen";

export default function DeleteDeckPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <DeleteDeckScreen params={params} />
    </Suspense>
  );
}
