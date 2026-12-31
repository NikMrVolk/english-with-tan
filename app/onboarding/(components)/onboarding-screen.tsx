"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Dots, Page, Row, Stack, Typography } from "@/components/ui";
import { useLearnEStore } from "@/lib/learn-e-store";

const SLIDES = [
  {
    title: "Свой темп",
    text: "Короткий урок можно вставить между делами. Маршрут держится выбранной цели, без обязательной нормы на день.",
  },
  {
    title: "Где удобно",
    text: "Открой курс с телефона или компьютера и продолжи с того же места в этом браузере.",
  },
  {
    title: "Темы на выбор",
    text: "Путешествия, работа, кино и другие темы: учишь то, что пригодится в своих ситуациях.",
  },
  {
    title: "Понятный старт",
    text: "Сначала короткий опрос, потом каталог курсов и карточки. Опрос нужен, чтобы собрать стартовый набор разделов.",
  },
] as const;

function SlideArt({ index }: { index: number }) {
  const fills = ["#d9f8e4", "#e7f1ff", "#fff1d9", "#f3e8ff"];
  return (
    <svg width="240" height="200" viewBox="0 0 240 200" aria-hidden="true">
      <rect x="20" y="24" width="200" height="152" rx="28" fill={fills[index]} />
      <circle cx="78" cy="92" r="28" fill="#3ecf6a" />
      <rect x="118" y="70" width="72" height="14" rx="7" fill="#1f9d4d" />
      <rect x="118" y="96" width="54" height="12" rx="6" fill="#8fd9a8" />
      <rect x="48" y="138" width="144" height="12" rx="6" fill="#ffffff" />
    </svg>
  );
}

export function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const { finishOnboarding } = useLearnEStore();
  const slide = SLIDES[step];
  const last = step === SLIDES.length - 1;

  function goNext() {
    if (!last) {
      setStep((current) => current + 1);
      return;
    }
    finishOnboarding();
    router.replace("/signin");
  }

  return (
    <Page look="onboarding" testId="onboarding-screen">
      <Typography variant="brand">Learn E</Typography>
      <Stack look="art">
        <SlideArt index={step} />
      </Stack>
      <Stack look="copy">
        <Typography as="h1">{slide.title}</Typography>
        <Typography>{slide.text}</Typography>
      </Stack>
      <Dots count={SLIDES.length} active={step} />
      <Row look="onboarding">
        {step > 0 ? (
          <Button
            variant="secondary"
            testId="onboarding-back"
            onClick={() => setStep((current) => current - 1)}
          >
            Назад
          </Button>
        ) : null}
        <Button variant="primary" testId="onboarding-next" onClick={goNext}>
          {last ? "Начать" : "Дальше"}
        </Button>
      </Row>
    </Page>
  );
}
