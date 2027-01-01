import { Typography } from "@/components/ui/typography";

export function LearnECardsSaveBanner({ visible }: { visible: boolean }) {
  if (!visible) {
    return null;
  }

  return (
    <Typography variant="banner" testId="cards-save-error" role="status">
      Браузер не сохранил данные. Прогресс не записан.
    </Typography>
  );
}
