import assert from "node:assert/strict";
import { test } from "node:test";
import {
  VOICE_FAILED_TEXT,
  VOICE_NOT_ALLOWED_TEXT,
  VOICE_START_FAILED_TEXT,
  VOICE_UNAVAILABLE_TEXT,
  decideVoiceAvailability,
  decideVoiceRecognitionError,
  decideVoiceStart,
  decideVoiceStartException,
  decideVoiceStarted,
} from "./learn-e-voice";

test("missing SpeechRecognition constructor returns refusal and fallback", () => {
  const decision = decideVoiceAvailability(false);
  assert.equal(decision.ok, false);
  assert.equal(decision.message, VOICE_UNAVAILABLE_TEXT);
  assert.equal(decision.fallback, true);
  assert.deepEqual(decision.fallbackKinds, ["type", "choice", "assemble"]);
});

test("recognition errors return refusal and fallback", () => {
  const failed = decideVoiceRecognitionError("no-speech");
  assert.equal(failed.ok, false);
  assert.equal(failed.message, VOICE_FAILED_TEXT);
  assert.equal(failed.fallback, true);
  assert.deepEqual(failed.fallbackKinds, ["type", "choice", "assemble"]);
});

test("not-allowed and service-not-allowed explain closed microphone access", () => {
  const denied = decideVoiceRecognitionError("not-allowed");
  const blocked = decideVoiceRecognitionError("service-not-allowed");
  assert.equal(denied.message, VOICE_NOT_ALLOWED_TEXT);
  assert.equal(blocked.message, VOICE_NOT_ALLOWED_TEXT);
  assert.equal(denied.fallback, true);
  assert.equal(blocked.fallback, true);
  assert.match(VOICE_NOT_ALLOWED_TEXT, /закрыт/);
  assert.match(VOICE_NOT_ALLOWED_TEXT, /печатью, выбором или сборкой слова/);
});

test("start exception returns refusal and fallback", () => {
  const decision = decideVoiceStartException();
  assert.equal(decision.ok, false);
  assert.equal(decision.message, VOICE_START_FAILED_TEXT);
  assert.equal(decision.fallback, true);
});

test("successful start without error has no refusal text", () => {
  const decision = decideVoiceStarted();
  assert.equal(decision.ok, true);
  assert.equal(decision.message, null);
  assert.equal(decision.fallback, false);
  assert.deepEqual(decision.fallbackKinds, []);

  const combined = decideVoiceStart({
    hasConstructor: true,
    startThrew: false,
    recognitionError: null,
  });
  assert.equal(combined.ok, true);
  assert.equal(combined.message, null);
});

test("combined start decision covers constructor, throw and recognition error", () => {
  assert.equal(
    decideVoiceStart({
      hasConstructor: false,
      startThrew: false,
      recognitionError: null,
    }).message,
    VOICE_UNAVAILABLE_TEXT,
  );
  assert.equal(
    decideVoiceStart({
      hasConstructor: true,
      startThrew: true,
      recognitionError: null,
    }).message,
    VOICE_START_FAILED_TEXT,
  );
  assert.equal(
    decideVoiceStart({
      hasConstructor: true,
      startThrew: false,
      recognitionError: "not-allowed",
    }).message,
    VOICE_NOT_ALLOWED_TEXT,
  );
});
