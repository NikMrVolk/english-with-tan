import styles from "./dots.module.css";

export function Dots({ count, active }: { count: number; active: number }) {
  return (
    <div className={styles.dots} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={index === active ? styles.active : ""} />
      ))}
    </div>
  );
}
