import { Typography } from "@/components/ui/typography";

export function LearnESaveBanner({
  visible,
  testId,
  text = "Браузер не сохранил данные. Прогресс не записан.",
}: {
  visible: boolean;
  testId: string;
  text?: string;
}) {
  if (!visible) {
    return null;
  }

  return (
    <Typography variant="banner" testId={testId} role="status">
      {text}
    </Typography>
  );
}
