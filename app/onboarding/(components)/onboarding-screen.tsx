"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormattedMessage } from "react-intl";
import { Button } from "@/components/ui/button";
import { Dots } from "@/components/ui/dots";
import { Page } from "@/components/ui/page";
import { Row } from "@/components/ui/row";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { useLearnEStore } from "@/lib/learn-e-store";

const SLIDES = [
  {
    leadId: "onboarding.slide1.lead",
    accentId: "onboarding.slide1.accent",
    textId: "onboarding.slide1.text",
  },
  {
    leadId: "onboarding.slide2.lead",
    accentId: "onboarding.slide2.accent",
    textId: "onboarding.slide2.text",
  },
  {
    leadId: "onboarding.slide3.lead",
    accentId: "onboarding.slide3.accent",
    textId: "onboarding.slide3.text",
  },
  {
    leadId: "onboarding.slide4.lead",
    accentId: "onboarding.slide4.accent",
    textId: "onboarding.slide4.text",
  },
] as const;

function SlideArt({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 320 280" aria-hidden="true">
        <ellipse cx="160" cy="248" rx="108" ry="14" fill="#e8f7ec" />
        <path
          d="M78 214c28-18 46-18 70-4 26 16 48 14 78-8"
          fill="none"
          stroke="#c8ebd0"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <rect x="92" y="168" width="136" height="28" rx="10" fill="#55ba5d" />
        <rect x="104" y="176" width="78" height="8" rx="4" fill="#e8f7ec" />
        <rect x="78" y="132" width="164" height="30" rx="10" fill="#27ae60" />
        <rect x="92" y="142" width="96" height="8" rx="4" fill="#d9f8e4" />
        <rect x="96" y="96" width="128" height="28" rx="10" fill="#8fd9a8" />
        <rect x="108" y="106" width="64" height="8" rx="4" fill="#ffffff" />
        <rect x="118" y="62" width="84" height="26" rx="10" fill="#3ecf6a" />
        <path d="M160 62V28" stroke="#1f9d4d" strokeWidth="4" />
        <path d="M160 28h34l-8 10 8 10h-34z" fill="#55ba5d" />
        <circle cx="78" cy="78" r="10" fill="#f2c14e" />
        <circle cx="248" cy="118" r="8" fill="#f2c14e" />
        <circle cx="64" cy="150" r="6" fill="#f6d98a" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg viewBox="0 0 320 280" aria-hidden="true">
        <ellipse cx="160" cy="248" rx="108" ry="14" fill="#e8f7ec" />
        <rect x="58" y="46" width="148" height="188" rx="28" fill="#27ae60" />
        <rect x="70" y="62" width="124" height="156" rx="18" fill="#f7fff8" />
        <rect x="86" y="82" width="92" height="10" rx="5" fill="#55ba5d" />
        <rect x="86" y="104" width="72" height="8" rx="4" fill="#c8ebd0" />
        <rect x="86" y="122" width="84" height="8" rx="4" fill="#c8ebd0" />
        <rect x="86" y="148" width="92" height="48" rx="12" fill="#e8f7ec" />
        <circle cx="214" cy="168" r="46" fill="#55ba5d" />
        <path
          d="M196 168c0-12 8-22 18-22s18 10 18 22"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="188" y="166" width="12" height="22" rx="6" fill="#ffffff" />
        <rect x="228" y="166" width="12" height="22" rx="6" fill="#ffffff" />
        <circle cx="248" cy="78" r="16" fill="#f2c14e" />
      </svg>
    );
  }

  if (index === 2) {
    return (
      <svg viewBox="0 0 320 280" aria-hidden="true">
        <ellipse cx="160" cy="248" rx="108" ry="14" fill="#e8f7ec" />
        <rect x="48" y="58" width="104" height="78" rx="20" fill="#55ba5d" />
        <rect x="168" y="58" width="104" height="78" rx="20" fill="#8fd9a8" />
        <rect x="48" y="150" width="104" height="78" rx="20" fill="#27ae60" />
        <rect x="168" y="150" width="104" height="78" rx="20" fill="#3ecf6a" />
        <rect x="68" y="82" width="48" height="8" rx="4" fill="#e8f7ec" />
        <rect x="68" y="98" width="32" height="8" rx="4" fill="#d9f8e4" />
        <rect x="188" y="82" width="48" height="8" rx="4" fill="#ffffff" />
        <rect x="188" y="98" width="36" height="8" rx="4" fill="#f7fff8" />
        <rect x="68" y="174" width="48" height="8" rx="4" fill="#d9f8e4" />
        <rect x="68" y="190" width="28" height="8" rx="4" fill="#e8f7ec" />
        <rect x="188" y="174" width="52" height="8" rx="4" fill="#e8f7ec" />
        <rect x="188" y="190" width="34" height="8" rx="4" fill="#d9f8e4" />
        <circle cx="248" cy="48" r="10" fill="#f2c14e" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 280" aria-hidden="true">
      <ellipse cx="160" cy="248" rx="108" ry="14" fill="#e8f7ec" />
      <circle cx="160" cy="132" r="78" fill="#e8f7ec" />
      <circle
        cx="160"
        cy="132"
        r="58"
        fill="none"
        stroke="#c8ebd0"
        strokeWidth="14"
      />
      <circle
        cx="160"
        cy="132"
        r="58"
        fill="none"
        stroke="#27ae60"
        strokeWidth="14"
        strokeDasharray="250 364"
        strokeLinecap="round"
        transform="rotate(-90 160 132)"
      />
      <rect x="124" y="108" width="72" height="48" rx="12" fill="#ffffff" />
      <rect x="136" y="122" width="48" height="8" rx="4" fill="#55ba5d" />
      <rect x="136" y="136" width="32" height="8" rx="4" fill="#c8ebd0" />
      <circle cx="78" cy="78" r="12" fill="#f2c14e" />
      <circle cx="246" cy="176" r="9" fill="#8fd9a8" />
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
      <Dots count={SLIDES.length} active={step} />
      <Stack look="art">
        <SlideArt index={step} />
      </Stack>
      <Stack look="copy">
        <Typography as="h1">
          <span>
            <FormattedMessage id={slide.leadId} />
          </span>
          <span>
            <FormattedMessage id={slide.accentId} />
          </span>
        </Typography>
        <Typography>
          <FormattedMessage id={slide.textId} />
        </Typography>
      </Stack>
      <Row look="onboarding">
        {step > 0 ? (
          <Button
            variant="text"
            testId="onboarding-back"
            onClick={() => setStep((current) => current - 1)}
          >
            <FormattedMessage id="common.back" />
          </Button>
        ) : null}
        <Button variant="primary" testId="onboarding-next" onClick={goNext}>
          <FormattedMessage id={last ? "onboarding.signIn" : "common.next"} />
        </Button>
      </Row>
    </Page>
  );
}
