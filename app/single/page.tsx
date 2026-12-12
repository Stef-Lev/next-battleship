"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import AudioSettings from "../../components/AudioSettings/AudioSettings";
import BoardPanel from "../../components/BoardPanel/BoardPanel";
import FleetSetup from "../../components/FleetSetup/FleetSetup";
import GameResult from "../../components/GameResult/GameResult";
import SeaBoard from "../../components/SeaBoard/SeaBoard";
import useGameAudio from "../../hooks/useGameAudio";
import useDelayedValue from "../../hooks/useDelayedValue";
import { cpuTarget, defeated, fire, FLEET, isSunk, randomFleet, shotEffect, type Board, type Position } from "../../utils/battleship";
import styles from "./page.module.css";

const VIEW_DELAY = 1100;

type Phase = "setup" | "player" | "cpu" | "won" | "lost";

export default function SinglePage() {
  const [player, setPlayer] = useState<Board>({ ships: [], shots: [] });
  const [enemy, setEnemy] = useState<Board>({ ships: [], shots: [] });
  const [phase, setPhase] = useState<Phase>("setup");
  const [setupKey, setSetupKey] = useState(0);
  const cpuStreak = useRef(0);
  const { music, hit, bomb, preferences, startMusic, playEffect, updateMusicVolume, updateEffectsVolume, toggleMusicMute, toggleEffectsMute } = useGameAudio();

  useEffect(() => {
    if (phase !== "cpu") return;
    const timer = window.setTimeout(() => {
      const target = cpuTarget(player);
      const next = fire(player, target);
      const shot = next.shots[next.shots.length - 1];
      playEffect(shotEffect(next, shot));
      setPlayer(next);
      cpuStreak.current = shot.hit ? cpuStreak.current + 1 : 0;
      setPhase(defeated(next) ? "lost" : shot.hit ? "cpu" : "player");
    }, cpuStreak.current ? 900 : VIEW_DELAY + 900);
    return () => window.clearTimeout(timer);
  }, [phase, player, playEffect]);

  function start() {
    if (player.ships.length !== FLEET.length) return;
    setEnemy({ ships: randomFleet(), shots: [] });
    setPhase("player");
  }

  function attack(position: Position) {
    if (phase !== "player") return;
    const next = fire(enemy, position);
    const shot = next.shots[next.shots.length - 1];
    playEffect(shotEffect(next, shot));
    setEnemy(next);
    setPhase(defeated(next) ? "won" : shot.hit ? "player" : "cpu");
  }

  function reset() {
    setPlayer({ ships: [], shots: [] });
    setEnemy({ ships: [], shots: [] });
    setPhase("setup");
    setSetupKey((key) => key + 1);
  }

  const setup = phase === "setup";
  const view = useDelayedValue(phase === "cpu" || phase === "lost" ? "own" : "enemy", VIEW_DELAY);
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
          {!setup && <button className={styles.secondary} type="button" onClick={reset}>New game</button>}
        </div>
        {setup ? <FleetSetup key={setupKey} ships={player.ships} onChange={(ships) => setPlayer({ ships, shots: [] })} onReset={reset} onReady={start} readyLabel="Start battle" /> : <>
          <p className={styles.status} aria-live="polite">{status}</p>
          <div className={styles.stage}>
            <div className={styles.boards} data-view={view}>
              <BoardPanel eyebrow="YOUR TARGET" title="Enemy waters" status={`${enemy.ships.filter((ship) => !isSunk(ship, enemy.shots)).length} ships left`}>
                <SeaBoard board={enemy} reveal={phase === "lost"} highlightSunk disabled={phase !== "player"} onSelect={attack} label="Enemy waters" />
              </BoardPanel>
              <BoardPanel eyebrow="DEFEND YOUR FLEET" title="Your waters" status={`${player.ships.filter((ship) => !isSunk(ship, player.shots)).length} ships left`}>
                <SeaBoard board={player} reveal disabled label="Your waters" />
              </BoardPanel>
            </div>
            {(phase === "won" || phase === "lost") && <GameResult outcome={phase === "won" ? "win" : "lose"} />}
          </div>
        </>}
      </div>
    </main>
  );
}
