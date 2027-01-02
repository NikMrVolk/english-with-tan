import { markupTestId } from "../markup-test-id";

export function DeleteDeckArt({
  label,
  testId,
}: {
  label: string;
  testId?: string;
}) {
  return (
    <div
      className="grid w-full max-w-[220px] place-items-center"
      {...markupTestId(testId)}
    >
      <svg
        className="h-auto w-full"
        viewBox="0 0 320 180"
        width="220"
        height="124"
        role="img"
        aria-label={label}
      >
        <circle cx="160" cy="92" r="70" fill="#e8f7ec" />
        <rect x="108" y="48" width="78" height="96" rx="14" fill="#d7eadb" />
        <rect x="128" y="34" width="78" height="96" rx="14" fill="#ffffff" />
        <rect x="144" y="56" width="46" height="8" rx="4" fill="#c5dccb" />
        <rect x="144" y="74" width="34" height="8" rx="4" fill="#dce8e0" />
        <circle cx="206" cy="122" r="22" fill="#e64f4f" />
        <path
          d="M196 122h20"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
