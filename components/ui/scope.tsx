import type { ReactNode } from "react";
import styles from "./scope.module.css";

export function Scope({
  look,
  children,
}: {
  look: "cards";
  children: ReactNode;
}) {
  return (
    <div className={styles.cards} data-scope={look}>
      {children}
    </div>
  );
}
