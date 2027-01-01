export function markupTestId(
  testId?: string,
): { "data-testid": string } | Record<string, never> {
  if (process.env.NODE_ENV === "production" || testId === undefined) {
    return {};
  }
  return { "data-testid": testId };
}
