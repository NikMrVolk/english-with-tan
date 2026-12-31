import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { DeleteDeckScreen } from "./(components)/delete-deck-screen";
import "../../cards.css";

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
