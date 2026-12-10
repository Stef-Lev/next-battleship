import Image from "next/image";
import Link from "next/link";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import LinkCard from "../components/LinkCard/LinkCard";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <Image className={styles.logo} src="/logo.svg" alt="" width={42} height={42} />
            <span>BATTLESHIP <small>THE NAVAL STRATEGY CLASSIC</small></span>
          </div>
          <Link className={styles.instructionsLink} href="/instructions"><FontAwesomeIcon icon={faCircleInfo} aria-hidden="true" /> How to play</Link>
        </header>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>TWO FLEETS. ONE OCEAN.</p>
          <h1>Make every<br />shot <em>count.</em></h1>
          <p>Position your fleet, find your opponent, and take command of the board.</p>
        </div>
        <section className={styles.modes} aria-label="Choose a game mode">
          <LinkCard href="/single" mode="dark" aboveTitle="JUST YOU & THE CPU" title="Play solo" subtitle="Set your fleet and test your strategy against the CPU." orderNumber="01" />
          <LinkCard href="/multi" mode="light" aboveTitle="BETTER TOGETHER" title="Play a friend" subtitle="Create a private room and battle online." orderNumber="02" />
        </section>
        <p className={styles.footer}>10 × 10 GRID &nbsp; · &nbsp; FIVE SHIPS &nbsp; · &nbsp; ALL STRATEGY</p>
      </div>
    </main>
  );
}
