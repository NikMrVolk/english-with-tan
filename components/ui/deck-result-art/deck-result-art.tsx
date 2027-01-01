import { markupTestId } from "../markup-test-id";
import styles from "./deck-result-art.module.css";

export function DeckResultArt({
  label,
  testId,
}: {
  label: string;
  testId?: string;
}) {
  return (
    <div className={styles.art} {...markupTestId(testId)}>
      <svg
        className={styles.image}
        viewBox="0 0 220 220"
        width="220"
        height="220"
        role="img"
        aria-label={label}
      >
        <circle cx="110" cy="112" r="86" fill="#e8f7ec" />
        <circle cx="46" cy="58" r="7" fill="#55ba5d" />
        <circle cx="178" cy="70" r="5" fill="#27ae60" />
        <circle cx="168" cy="168" r="8" fill="#dce8e0" />
        <rect
          x="62"
          y="58"
          width="96"
          height="118"
          rx="16"
          fill="#ffffff"
          stroke="#d5e3da"
          strokeWidth="2"
          transform="rotate(-12 110 117)"
        />
        <rect
          x="62"
          y="52"
          width="96"
          height="118"
          rx="16"
          fill="#ffffff"
          stroke="#c5ddd0"
          strokeWidth="2"
        />
        <rect x="78" y="74" width="64" height="10" rx="5" fill="#e8f7ec" />
        <rect x="78" y="94" width="48" height="8" rx="4" fill="#dce8e0" />
        <rect x="78" y="112" width="56" height="8" rx="4" fill="#dce8e0" />
        <circle cx="132" cy="148" r="18" fill="#55ba5d" />
        <path
          d="M124 148.5 129.2 154 141 141.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
