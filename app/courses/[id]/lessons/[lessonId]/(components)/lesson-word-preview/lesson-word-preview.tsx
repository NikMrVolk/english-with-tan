import { FormattedMessage } from "react-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Stack } from "@/components/ui/stack";
import { Tag } from "@/components/ui/tag";
import { Typography } from "@/components/ui/typography";
import type { LessonWordPreview as LessonWordPreviewData } from "@/lib/learn-e-lessons-types";

export function LessonWordPreview({
  preview,
  audioError,
  onPlay,
  onPlaySlow,
  onStartQuiz,
}: {
  preview: LessonWordPreviewData;
  audioError: string;
  onPlay: () => void;
  onPlaySlow: () => void;
  onStartQuiz: () => void;
}) {
  return (
    <>
      <Card look="preview" testId="lesson-preview">
        <Stack look="tags">
          <Tag tone="amber">{preview.level}</Tag>
          <Tag tone="green">{preview.partOfSpeechRu}</Tag>
        </Stack>
        <Typography variant="lessonPrompt" testId="lesson-word">
          {preview.wordEn}
        </Typography>
        <Typography variant="hint" testId="lesson-transcription">
          <FormattedMessage
            id="lesson.transcription"
            values={{
              transcription: preview.transcription,
              syllables: preview.syllables,
            }}
          />
        </Typography>
        <Stack look="audio">
          <Button variant="audio" testId="lesson-play-audio" onClick={onPlay}>
            <FormattedMessage id="lesson.play" />
          </Button>
          <Button
            variant="audioSlow"
            testId="lesson-play-audio-slow"
            onClick={onPlaySlow}
          >
            <FormattedMessage id="lesson.playSlow" />
          </Button>
        </Stack>
        {audioError ? (
          <Typography variant="status" testId="lesson-audio-error">
            {audioError}
          </Typography>
        ) : null}
        <Typography testId="lesson-translation">{preview.translationRu}</Typography>
        <Typography variant="hint">{preview.exampleEn}</Typography>
        <Typography variant="hint">{preview.exampleRu}</Typography>
        <Card look="related" testId="lesson-related">
          <Typography variant="kicker">
            <FormattedMessage id="lesson.related" />
          </Typography>
          {preview.relatedWords.map((item) => (
            <Stack key={item.wordEn} look="pair">
              <Typography>
                <FormattedMessage
                  id="lesson.relatedPair"
                  values={{
                    word: item.wordEn,
                    translation: item.translationRu,
                  }}
                />
              </Typography>
              <Typography variant="hint">{item.exampleEn}</Typography>
            </Stack>
          ))}
        </Card>
      </Card>
      <Button
        variant="primary"
        atBottom
        testId="lesson-start-quiz"
        onClick={onStartQuiz}
      >
        <FormattedMessage id="lesson.startQuiz" />
      </Button>
    </>
  );
}
