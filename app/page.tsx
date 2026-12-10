import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>NEXT BATTLESHIP</p>
        <h1>Ready your fleet.</h1>
        <p className={styles.description}>
          The classic naval strategy game is being prepared for solo play and
          online matches.
        </p>
        <p className={styles.status}>Project initialized · Gameplay coming soon</p>
      </section>
    </main>
  );
}
