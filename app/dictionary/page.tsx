"use client";

import { FormEvent, useState } from "react";
import { QuotaGuard } from "@/components/quota-guard";
import { ScreenShell } from "@/components/screen-shell";
import { useAppStore } from "@/lib/app-store";
import type { AddWordFailureReason } from "@/lib/dictionary";

const ERROR_TEXT: Record<AddWordFailureReason, string> = {
  "empty-english": "Пустое слово не сохраняется.",
  "empty-translation": "Пустой перевод не сохраняется.",
  duplicate: "Такое английское слово уже есть в словаре.",
};

export default function DictionaryPage() {
  const { ready, state, addWord } = useAppStore();
  const [english, setEnglish] = useState("");
  const [translations, setTranslations] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = addWord(english, translations);

    if (!result.ok) {
      setError(ERROR_TEXT[result.reason]);
      return;
    }

    setEnglish("");
    setTranslations("");
    setError(null);
  }

  return (
    <QuotaGuard>
      <ScreenShell title="Словарь">
        {!ready ? (
          <p className="text-sm text-zinc-500">Загружаем словарь.</p>
        ) : (
          <>
            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-1 text-sm">
                Английское слово
                <input
                  name="english"
                  value={english}
                  onChange={(event) => setEnglish(event.target.value)}
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-base dark:border-zinc-700"
                  autoComplete="off"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Русские переводы
                <input
                  name="translations"
                  value={translations}
                  onChange={(event) => setTranslations(event.target.value)}
                  placeholder="через запятую, если несколько"
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-base dark:border-zinc-700"
                  autoComplete="off"
                />
              </label>
              <button
                type="submit"
                className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                Добавить слово
              </button>
              {error ? (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              ) : null}
            </form>

            <p className="text-sm text-zinc-500">Слов: {state.words.length}</p>

            <ul className="flex flex-col gap-2">
              {state.words.map((word) => (
                <li
                  key={word.id}
                  className="rounded-md border border-zinc-200 px-3 py-2 dark:border-zinc-800"
                >
                  <span className="font-medium">{word.english}</span>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {" "}
                    — {word.translations.join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </ScreenShell>
    </QuotaGuard>
  );
}
