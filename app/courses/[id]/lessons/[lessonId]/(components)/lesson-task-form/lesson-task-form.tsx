"use client";

import { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { Typography } from "@/components/ui/typography";
import { shuffleLetters } from "@/lib/learn-e-lessons";
import type {
  LessonAnswerKind,
  LessonTask,
} from "@/lib/learn-e-lessons-types";
import {
  VOICE_FAILED_TEXT,
  VOICE_NOT_ALLOWED_TEXT,
  VOICE_START_FAILED_TEXT,
  VOICE_UNAVAILABLE_TEXT,
  decideVoiceAvailability,
  decideVoiceRecognitionError,
  decideVoiceStartException,
  speechRecognitionConstructor,
} from "@/lib/learn-e-voice";

async function confirmMicrophoneAccess(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return false;
  }

  try {
    const stream = await Promise.race([
      navigator.mediaDevices.getUserMedia({ audio: true }),
      new Promise<never>((_, reject) => {
        window.setTimeout(() => {
          reject(new Error("timeout"));
        }, 2500);
      }),
    ]);
    stream.getTracks().forEach((track) => {
      track.stop();
    });
    return true;
  } catch {
    return false;
  }
}

function voiceMessageId(message: string | null) {
  if (message === VOICE_UNAVAILABLE_TEXT) {
    return "voice.unavailable";
  }
  if (message === VOICE_START_FAILED_TEXT) {
    return "voice.startFailed";
  }
  if (message === VOICE_NOT_ALLOWED_TEXT) {
    return "voice.notAllowed";
  }
  return "voice.failed";
}

export function LessonTaskForm({
  task,
  locked,
  micError,
  onMicError,
  onSubmit,
}: {
  task: LessonTask;
  locked: boolean;
  micError: string;
  onMicError: (message: string) => void;
  onSubmit: (value: string, kind: LessonAnswerKind) => void;
}) {
  const intl = useIntl();
  const [typed, setTyped] = useState("");
  const [choice, setChoice] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [voiceText, setVoiceText] = useState("");
  const [fallbackKind, setFallbackKind] = useState<LessonAnswerKind | null>(
    null,
  );
  const letters = useMemo(
    () => shuffleLetters(task.assembleWord, task.id),
    [task.assembleWord, task.id],
  );
  const built = picked.map((index) => letters[index] ?? "");
  const used = built.length;
  const activeKind =
    task.kind === "voice" && fallbackKind ? fallbackKind : task.kind;
  const canSubmit =
    !locked &&
    ((activeKind === "type" && typed.trim().length > 0) ||
      (activeKind === "choice" && choice.length > 0) ||
      (activeKind === "assemble" && used === task.assembleWord.length) ||
      (activeKind === "voice" && voiceText.length > 0));

  function submitCurrent() {
    if (!canSubmit) {
      return;
    }
    if (activeKind === "type") {
      onSubmit(typed, "type");
      return;
    }
    if (activeKind === "choice") {
      onSubmit(choice, "choice");
      return;
    }
    if (activeKind === "assemble") {
      onSubmit(built.join(""), "assemble");
      return;
    }
    onSubmit(voiceText, "voice");
  }

  function refuseVoice(message: string) {
    onMicError(message);
    setFallbackKind("type");
  }

  async function startVoice() {
    const Ctor = speechRecognitionConstructor();
    const available = decideVoiceAvailability(Boolean(Ctor));
    if (!available.ok || !Ctor) {
      refuseVoice(voiceMessageId(available.message ?? VOICE_UNAVAILABLE_TEXT));
      return;
    }

    const accessConfirmed = await confirmMicrophoneAccess();
    if (!accessConfirmed) {
      refuseVoice("voice.notAllowed");
      return;
    }

    try {
      const recognition = new Ctor();
      let settled = false;
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? "";
        settled = true;
        if (!transcript) {
          refuseVoice("voice.failed");
          return;
        }
        setVoiceText(transcript);
      };
      recognition.onerror = (event) => {
        settled = true;
        const failed = decideVoiceRecognitionError(event.error);
        refuseVoice(voiceMessageId(failed.message ?? VOICE_FAILED_TEXT));
      };
      recognition.onend = () => {
        if (!settled) {
          refuseVoice("voice.failed");
        }
      };
      recognition.start();
      window.setTimeout(() => {
        if (!settled) {
          refuseVoice("voice.failed");
        }
      }, 4000);
    } catch {
      const failed = decideVoiceStartException();
      refuseVoice(voiceMessageId(failed.message ?? VOICE_START_FAILED_TEXT));
    }
  }

  function dropBuiltLetter(index: number) {
    setPicked((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function pickLetter(index: number) {
    setPicked((current) => [...current, index]);
  }

  function chooseFallbackType() {
    setFallbackKind("type");
  }

  function chooseFallbackChoice() {
    setFallbackKind("choice");
  }

  function chooseFallbackAssemble() {
    setFallbackKind("assemble");
  }

  return (
    <>
      <Card look="lesson">
        {task.kind === "type" || activeKind === "type" ? (
          <Label look="lesson">
            <FormattedMessage id="lesson.typeLabel" />
            <Input
              look="lesson"
              testId="lesson-type-input"
              value={typed}
              disabled={locked}
              onChange={(event) => setTyped(event.target.value)}
              placeholder={intl.formatMessage({ id: "lesson.typePlaceholder" })}
            />
          </Label>
        ) : null}

        {activeKind === "choice" ? (
          <Stack look="lessonChoices">
            {task.choicesRu.map((item, index) => (
              <Button
                key={item}
                variant="lessonChoice"
                selected={choice === item}
                testId={`lesson-choice-${index}`}
                disabled={locked}
                onClick={() => setChoice(item)}
              >
                {item}
              </Button>
            ))}
          </Stack>
        ) : null}

        {activeKind === "assemble" ? (
          <>
            <Typography variant="hint">
              <FormattedMessage id="lesson.assembleHint" />
            </Typography>
            <Stack look="built" testId="lesson-built">
              {built.map((letter, index) => (
                <Button
                  key={`${letter}-${index}`}
                  variant="builtLetter"
                  testId={`lesson-built-${index}`}
                  disabled={locked}
                  onClick={() => dropBuiltLetter(index)}
                >
                  {letter}
                </Button>
              ))}
            </Stack>
            <Stack look="letters">
              {letters.map((letter, index) => {
                const taken = picked.includes(index);
                return (
                  <Button
                    key={`${letter}-${index}`}
                    variant="letter"
                    testId={`lesson-letter-${index}`}
                    disabled={locked || taken}
                    onClick={() => pickLetter(index)}
                  >
                    {letter}
                  </Button>
                );
              })}
            </Stack>
            <Typography variant="status" testId="lesson-assemble-count">
              <FormattedMessage id="lesson.assembled" values={{ count: used }} />
            </Typography>
          </>
        ) : null}

        {task.kind === "voice" && activeKind === "voice" ? (
          <Button
            variant="secondary"
            testId="lesson-voice-start"
            disabled={locked}
            onClick={startVoice}
          >
            <FormattedMessage id="lesson.speak" />
          </Button>
        ) : null}

        {task.kind === "voice" && activeKind === "voice" && voiceText ? (
          <Typography variant="status" testId="lesson-voice-text">
            <FormattedMessage id="lesson.heard" values={{ text: voiceText }} />
          </Typography>
        ) : null}

        {task.kind === "voice" && activeKind === "voice" && !voiceText ? (
          <Typography variant="hint">
            <FormattedMessage id="lesson.speakHint" />
          </Typography>
        ) : null}

        {micError ? (
          <Typography variant="mic" testId="lesson-mic-error">
            <FormattedMessage id={micError} />
          </Typography>
        ) : null}

        {task.kind === "voice" ? (
          <Stack look="fallback">
            <Button
              variant="secondary"
              testId="lesson-fallback-type"
              disabled={locked}
              onClick={chooseFallbackType}
            >
              <FormattedMessage id="lesson.fallbackType" />
            </Button>
            <Button
              variant="secondary"
              testId="lesson-fallback-choice"
              disabled={locked}
              onClick={chooseFallbackChoice}
            >
              <FormattedMessage id="lesson.fallbackChoice" />
            </Button>
            <Button
              variant="secondary"
              testId="lesson-fallback-assemble"
              disabled={locked}
              onClick={chooseFallbackAssemble}
            >
              <FormattedMessage id="lesson.fallbackAssemble" />
            </Button>
          </Stack>
        ) : null}
      </Card>

      {locked ? null : (
        <Button
          variant="primary"
          atBottom
          testId="lesson-submit"
          disabled={!canSubmit}
          onClick={submitCurrent}
        >
          <FormattedMessage id="lesson.check" />
        </Button>
      )}
    </>
  );
}
