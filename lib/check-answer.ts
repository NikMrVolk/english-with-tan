export function normalizeAnswer(value: string): string {
  return value.trim().toLocaleLowerCase("ru-RU");
}

export function checkAnswer(input: string, translations: string[]): boolean {
  const normalized = normalizeAnswer(input);
  if (!normalized) {
    return false;
  }

  return translations.some(
    (translation) => normalizeAnswer(translation) === normalized,
  );
}

export function formatCorrectAnswer(translations: string[]): string {
  return translations.join(", ");
}

export function firstLetterHint(translations: string[]): string {
  const first = translations[0]?.trim() ?? "";
  return first.charAt(0);
}
