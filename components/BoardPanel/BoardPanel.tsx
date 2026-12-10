import type { ReactNode } from "react";
import styles from "./BoardPanel.module.css";

type Props = {
  eyebrow: string;
  title: string;
  status: string;
  children: ReactNode;
};

export default function BoardPanel({ eyebrow, title, status, children }: Props) {
  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <div><p className={styles.eyebrow}>{eyebrow}</p><h2>{title}</h2></div>
        <span>{status}</span>
      </div>
      {children}
    </section>
  );
}
