import { QuotaGuard } from "@/components/quota-guard";
import { ScreenShell } from "@/components/screen-shell";
import { STORAGE_KEY } from "@/lib/storage";
import type { Word } from "@/lib/types";

export default function DictionaryPage() {
  const words: Word[] = [];

  return (
    <QuotaGuard>
      <ScreenShell title="Словарь">
        <p className="text-zinc-600 dark:text-zinc-400">
          Заглушка волны 0. Список слов и добавление появятся в следующей волне.
        </p>
        <p className="text-sm text-zinc-500">
          Слов: {words.length}. Ключ хранилища: {STORAGE_KEY}.
        </p>
      </ScreenShell>
    </QuotaGuard>
  );
}
