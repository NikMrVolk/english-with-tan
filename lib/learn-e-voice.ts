import { fallbackKindsForVoice } from "./learn-e-answer";
import type { LessonAnswerKind } from "./learn-e-lessons-types";

export const VOICE_UNAVAILABLE_TEXT =
  "Микрофон недоступен в этом браузере. Можно ответить печатью, выбором или сборкой слова.";

export const VOICE_FAILED_TEXT =
  "Микрофон не сработал. Можно ответить печатью, выбором или сборкой слова.";

export const VOICE_START_FAILED_TEXT =
  "Микрофон не удалось включить. Можно ответить печатью, выбором или сборкой слова.";

export const VOICE_NOT_ALLOWED_TEXT =
  "Доступ к микрофону закрыт. Можно ответить печатью, выбором или сборкой слова.";

export type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export type VoiceStartDecision = {
  ok: boolean;
  message: string | null;
  fallback: boolean;
  fallbackKinds: LessonAnswerKind[];
};

const FALLBACK_KINDS = fallbackKindsForVoice();

function refused(message: string): VoiceStartDecision {
  return {
    ok: false,
    message,
    fallback: true,
    fallbackKinds: FALLBACK_KINDS,
  };
}

function accepted(): VoiceStartDecision {
  return {
    ok: true,
    message: null,
    fallback: false,
    fallbackKinds: [],
  };
}

export function speechRecognitionConstructor():
  | (new () => SpeechRecognitionLike)
  | null {
  if (typeof window === "undefined") {
    return null;
  }

  const speechWindow = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };

  return (
    speechWindow.SpeechRecognition ??
    speechWindow.webkitSpeechRecognition ??
    null
  );
}

export function decideVoiceAvailability(
  hasConstructor: boolean,
): VoiceStartDecision {
  if (!hasConstructor) {
    return refused(VOICE_UNAVAILABLE_TEXT);
  }
  return accepted();
}

export function decideVoiceStartException(): VoiceStartDecision {
  return refused(VOICE_START_FAILED_TEXT);
}

export function decideVoiceRecognitionError(
  error: string,
): VoiceStartDecision {
  if (error === "not-allowed" || error === "service-not-allowed") {
    return refused(VOICE_NOT_ALLOWED_TEXT);
  }
  return refused(VOICE_FAILED_TEXT);
}

export function decideVoiceStarted(): VoiceStartDecision {
  return accepted();
}

export function decideVoiceStart(input: {
  hasConstructor: boolean;
  startThrew: boolean;
  recognitionError: string | null;
}): VoiceStartDecision {
  if (!input.hasConstructor) {
    return decideVoiceAvailability(false);
  }
  if (input.startThrew) {
    return decideVoiceStartException();
  }
  if (input.recognitionError) {
    return decideVoiceRecognitionError(input.recognitionError);
  }
  return decideVoiceStarted();
}
