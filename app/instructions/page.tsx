import Link from "next/link";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "../info.module.css";

export default function InstructionsPage() {
  return (
    <main className={styles.page}>
      <article className={styles.card}>
        <Link className={styles.back} href="/"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Back to Battleship</Link>
        <p className={styles.eyebrow}>THE FIELD GUIDE</p>
        <h1>How to <em>play.</em></h1>
        <h2>1. Place your fleet</h2>
        <p>Drag a ship from your fleet onto the 10 × 10 board. Drag a placed ship to move it or return it to its fleet slot, or select it and use Rotate to turn it. You can also select a ship and then a square, use the fleet slot&apos;s return button, or choose a random fleet. Ships may touch, but cannot overlap or extend off the board.</p>
        <h2>2. Take your shot</h2>
        <p>Once your fleet is ready, start the battle. Choose a square in enemy waters to fire. A cross marks a hit and a dot marks a miss. You and the CPU take one shot each per turn.</p>
        <h2>3. Sink the fleet</h2>
        <p>Hit every square of a ship to sink it. The first player to sink all five opposing ships wins. Start a new game to play again.</p>
        <h2>Play online</h2>
        <p>Create a private room and share the invite link with a friend. Confirm your fleet when it is ready; the battle starts once both players have confirmed. After the battle, both players can agree to a rematch.</p>
        <Link className={styles.button} href="/single">Play solo <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></Link>
      </article>
    </main>
  );
}
