"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import AudioSettings from "../../components/AudioSettings/AudioSettings";
import BoardPanel from "../../components/BoardPanel/BoardPanel";
import FleetSetup from "../../components/FleetSetup/FleetSetup";
import SeaBoard from "../../components/SeaBoard/SeaBoard";
import useGameAudio from "../../hooks/useGameAudio";
import { cells, coordinate, cpuTarget, defeated, fire, FLEET, isSunk, randomFleet, samePosition, shotEffect, type Board, type Position } from "../../utils/battleship";
import styles from "./page.module.css";

type Phase = "setup" | "player" | "cpu" | "won" | "lost";

export default function SinglePage() {
  const [player, setPlayer] = useState<Board>({ ships: [], shots: [] });
  const [enemy, setEnemy] = useState<Board>({ ships: [], shots: [] });
  const [phase, setPhase] = useState<Phase>("setup");
  const [history, setHistory] = useState<string[]>([]);
  const [setupKey, setSetupKey] = useState(0);
  const { music, hit, bomb, preferences, startMusic, playEffect, updateMusicVolume, updateEffectsVolume, toggleMusicMute, toggleEffectsMute } = useGameAudio();

  useEffect(() => {
    if (phase !== "cpu") return;
    const timer = window.setTimeout(() => {
      const target = cpuTarget(player);
      const next = fire(player, target);
      const shot = next.shots[next.shots.length - 1];
      playEffect(shotEffect(next, shot));
      setPlayer(next);
      setHistory((previous) => [`CPU: ${coordinate(target)} — ${shot.hit ? "hit" : "miss"}`, ...previous]);
      setPhase(defeated(next) ? "lost" : "player");
    }, 650);
    return () => window.clearTimeout(timer);
  }, [phase, player, playEffect]);

  function start() {
    if (player.ships.length !== FLEET.length) return;
    setEnemy({ ships: randomFleet(), shots: [] });
    setHistory([]);
    setPhase("player");
  }

  function attack(position: Position) {
    if (phase !== "player") return;
    const next = fire(enemy, position);
    const shot = next.shots[next.shots.length - 1];
    playEffect(shotEffect(next, shot));
    const sunk = next.ships.find((ship) => cells(ship).some((cell) => samePosition(cell, position)) && isSunk(ship, next.shots));
    setEnemy(next);
    setHistory((previous) => [`You: ${coordinate(position)} — ${sunk ? `sank ${sunk.name}` : shot.hit ? "hit" : "miss"}`, ...previous]);
    setPhase(defeated(next) ? "won" : "cpu");
  }

  function reset() {
    setPlayer({ ships: [], shots: [] });
    setEnemy({ ships: [], shots: [] });
    setPhase("setup");
    setSetupKey((key) => key + 1);
    setHistory([]);
  }

  const setup = phase === "setup";
  const status = phase === "player" ? "Your turn. Choose a square on the enemy board."
    : phase === "cpu" ? "The CPU is choosing a target…"
      : phase === "won" ? "Victory! You sank the enemy fleet." : "The CPU sank your fleet. Better luck next time.";

  return (
    <main className={styles.page} onClick={startMusic}>
      <audio ref={music} src="/audio/music.mp3" loop preload="metadata" aria-hidden="true" />
      <audio ref={hit} src="/audio/hit.mp3" preload="auto" aria-hidden="true" />
      <audio ref={bomb} src="/audio/bomb.mp3" preload="auto" aria-hidden="true" />
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link className={styles.back} href="/"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Back to Battleship</Link>
          <div className={styles.headerActions}>
            <Link className={styles.back} href="/instructions">How to play</Link>
            <AudioSettings musicVolume={preferences.musicVolume} effectsVolume={preferences.effectsVolume}
              onMusicVolumeChange={updateMusicVolume} onEffectsVolumeChange={updateEffectsVolume}
              onToggleMusicMute={toggleMusicMute} onToggleEffectsMute={toggleEffectsMute} />
          </div>
        </header>
        <div className={styles.heading}>
          <div><p className={styles.eyebrow}>SOLO BATTLE</p><h1>{setup ? <>Ready your <em>fleet.</em></> : <>Make your <em>move.</em></>}</h1></div>
          <button className={styles.secondary} type="button" onClick={reset}>{setup ? "Reset fleet" : "New game"}</button>
        </div>
        {setup ? <FleetSetup key={setupKey} ships={player.ships} onChange={(ships) => setPlayer({ ships, shots: [] })} onReady={start} readyLabel="Start battle" /> : <>
          <p className={styles.status} aria-live="polite">{status}</p>
          <div className={styles.boards}>
            <BoardPanel eyebrow="YOUR TARGET" title="Enemy waters" status={`${enemy.ships.filter((ship) => !isSunk(ship, enemy.shots)).length} ships left`}>
              <SeaBoard board={enemy} reveal={phase === "lost"} highlightSunk disabled={phase !== "player"} onSelect={attack} label="Enemy waters" />
            </BoardPanel>
            <BoardPanel eyebrow="DEFEND YOUR FLEET" title="Your waters" status={`${player.ships.filter((ship) => !isSunk(ship, player.shots)).length} ships left`}>
              <SeaBoard board={player} reveal disabled label="Your waters" />
            </BoardPanel>
            <aside className={styles.sidebar}>
              <p className={styles.eyebrow}>CAPTAIN’S LOG</p><h2>Recent shots.</h2>
              {history.length ? <ol className={styles.history}>{history.slice(0, 8).map((entry, index) => <li key={`${history.length - index}-${entry}`}>{entry}</li>)}</ol> : <p className={styles.muted}>Your shots will appear here.</p>}
              <p className={styles.hint}>Hit every square of a ship to sink it.</p>
            </aside>
          </div>
        </>}
      </div>
    </main>
  );
}
