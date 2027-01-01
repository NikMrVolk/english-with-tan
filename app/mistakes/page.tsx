import { Suspense } from "react";
import { Loading } from "@/components/ui/loading";
import { MistakesScreen } from "./(components)/mistakes-screen/mistakes-screen";

export default function MistakesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <MistakesScreen />
    </Suspense>
  );
}
