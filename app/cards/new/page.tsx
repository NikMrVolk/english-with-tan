import { Scope } from "@/components/ui/scope";
import { CreateDeckScreen } from "./(components)/create-deck-screen";

export default function CreateDeckPage() {
  return (
    <Scope look="cards">
      <CreateDeckScreen />
    </Scope>
  );
}
