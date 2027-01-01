import type { ReactNode } from "react";
import styles from "./create-deck-fields.module.css";

export function CreateDeckFields({ children }: { children: ReactNode }) {
  return (
    <div className={styles.fields} data-look="createFields">
      {children}
    </div>
  );
}
