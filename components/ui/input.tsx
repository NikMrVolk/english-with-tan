import type { ChangeEventHandler } from "react";
import { cx } from "./cx";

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
      className={cx(look === "lesson" && "lesson-input")}
      type={type}
      name={name}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
      data-testid={testId}
      onChange={onChange}
    />
  );
}
