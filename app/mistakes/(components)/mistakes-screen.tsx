import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { Stack, Typography } from "@/components/ui";

export function MistakesScreen() {
  return (
    <AppShell>
      <Stack testId="mistakes-screen">
        <Typography as="h1" variant="title">
          Ошибки
        </Typography>
        <EmptyState
          title="Ошибок пока нет"
          text="Когда появятся ответы, неверные попадут сюда. Повтор в этой волне ещё не включён."
        />
      </Stack>
    </AppShell>
  );
}
