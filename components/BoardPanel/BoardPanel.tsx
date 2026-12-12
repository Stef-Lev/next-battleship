import type { ReactNode } from "react";
import styles from "./BoardPanel.module.css";

type Props = {
  eyebrow: string;
  title: string;
  status: string;
  compact?: boolean;
  children: ReactNode;
};

export default function BoardPanel({ eyebrow, title, status, compact = false, children }: Props) {
  return (
    <section className={`${styles.panel} ${compact ? styles.compact : ""}`}>
      <div className={styles.header}>
        <div><p className={styles.eyebrow}>{eyebrow}</p><h2>{title}</h2></div>
        <span>{status}</span>
      </div>
      {children}
    </section>
  );
}
