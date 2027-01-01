import type { ChangeEventHandler } from "react";
import { cx } from "../cx";
import { markupTestId } from "../markup-test-id";
import styles from "./input.module.css";

export function Input({
  look = "default",
  type,
  name,
  value,
  placeholder,
  disabled,
  autoComplete,
  testId,
  onChange,
}: {
  look?: "default" | "lesson";
  type?: string;
  name?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  autoComplete?: string;
  testId?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <input
      className={cx(look === "lesson" && styles.lesson)}
      data-look={look}
      type={type}
      name={name}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
      {...markupTestId(testId)}
      onChange={onChange}
    />
  );
}
