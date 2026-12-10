import Link from "next/link";
import styles from "./LinkCard.module.css";

type Props = {
  href: string;
  mode: "light" | "dark";
  aboveTitle: string;
  title: string;
  subtitle: string;
  orderNumber: string;
};

export default function LinkCard({ href, mode, aboveTitle, title, subtitle, orderNumber }: Props) {
  return (
    <Link className={`${styles.mode} ${mode === "light" ? styles.light : ""}`} href={href}>
      <span className={styles.number}>{orderNumber}</span>
      <span className={styles.content}><span className={styles.label}>{aboveTitle}</span><strong>{title}</strong><span>{subtitle}</span></span>
    </Link>
  );
}
