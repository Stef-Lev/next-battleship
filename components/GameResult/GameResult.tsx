import styles from "./GameResult.module.css";

type Props = {
  outcome: "win" | "lose";
};

export default function GameResult({ outcome }: Props) {
  return (
    <div role="status" aria-live="polite" className={styles.overlay}>
      <div className={styles.card}>
        <h2>{outcome === "win" ? "You win" : "You lose"}</h2>
      </div>
    </div>
  );
}
