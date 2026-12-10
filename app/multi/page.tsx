import Link from "next/link";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "../info.module.css";

export default function MultiplayerPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <Link className={styles.back} href="/"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Back to Battleship</Link>
        <p className={styles.eyebrow}>BETTER TOGETHER</p>
        <h1>A friendly match is <em>on the horizon.</em></h1>
        <p>Online multiplayer is not available yet. Room codes, private fleets, and live matches are still being built.</p>
        <Link className={styles.button} href="/single">Play against the CPU <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
