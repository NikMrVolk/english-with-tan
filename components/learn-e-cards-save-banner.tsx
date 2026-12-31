export function LearnECardsSaveBanner({ visible }: { visible: boolean }) {
  if (!visible) {
    return null;
  }

  return (
    <p className="save-banner" data-testid="cards-save-error" role="status">
      Браузер не сохранил данные. Прогресс не записан.
    </p>
  );
}
