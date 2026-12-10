"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/core";
import { faArrowLeft, faArrowRight, faRotate } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import AudioSettings from "../../components/AudioSettings/AudioSettings";
import BoardPanel from "../../components/BoardPanel/BoardPanel";
import FleetPlacement from "../../components/FleetPlacement/FleetPlacement";
import SeaBoard from "../../components/SeaBoard/SeaBoard";
import ShipIcon from "../../components/ShipIcon/ShipIcon";
import useGameAudio from "../../hooks/useGameAudio";
import { canPlace, cells, coordinate, cpuTarget, defeated, fire, FLEET, isSunk, placeFleetShip, randomFleet, samePosition, shotEffect, SIZE, type Board, type Orientation, type Position, type Ship } from "../../utils/battleship";
import styles from "./page.module.css";

type Phase = "setup" | "player" | "cpu" | "won" | "lost";

function dropPosition(event: Pick<DragEndEvent, "over"> | Pick<DragOverEvent, "over">): Position | null {
  const position: unknown = event.over?.data.current?.position;
  if (typeof position !== "object" || position === null || !("row" in position) || !("col" in position) ||
      typeof position.row !== "number" || typeof position.col !== "number" ||
      !Number.isInteger(position.row) || !Number.isInteger(position.col)) return null;
  return { row: position.row, col: position.col };
}

export default function SinglePage() {
  const [player, setPlayer] = useState<Board>({ ships: [], shots: [] });
  const [enemy, setEnemy] = useState<Board>({ ships: [], shots: [] });
  const [phase, setPhase] = useState<Phase>("setup");
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(FLEET[0].name);
  const [draggedName, setDraggedName] = useState<string | null>(null);
  const [hovered, setHovered] = useState<Position | null>(null);
  const [grabbedIndex, setGrabbedIndex] = useState(0);
  const [dragAnchor, setDragAnchor] = useState({ x: 0, y: 0 });
  const [cellSize, setCellSize] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const { music, hit, bomb, preferences, startMusic, playEffect, updateMusicVolume, updateEffectsVolume, toggleMusicMute, toggleEffectsMute } = useGameAudio();
  const selectedShip = FLEET.find((ship) => ship.name === selectedName);
  const draggedShip = FLEET.find((ship) => ship.name === draggedName);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  function dragStartPosition(position: Position): Position {
    return {
      row: position.row - (orientation === "vertical" ? grabbedIndex : 0),
      col: position.col - (orientation === "horizontal" ? grabbedIndex : 0),
    };
  }

  const candidate: Ship | null = draggedShip && hovered ? { ...draggedShip, start: dragStartPosition(hovered), orientation } : null;
  const preview = candidate ? {
    cells: cells(candidate),
    valid: canPlace(player.ships.filter((ship) => ship.name !== candidate.name), candidate),
  } : null;

  useEffect(() => {
    const board = boardRef.current;
    if (phase !== "setup" || !board) return;
    const observer = new ResizeObserver(([entry]) => setCellSize(entry.contentRect.width / SIZE));
    observer.observe(board);
    return () => observer.disconnect();
  }, [phase]);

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

  function placeShip(name: string, position: Position) {
    const spec = FLEET.find((ship) => ship.name === name);
    if (!spec) return;
    const ship: Ship = { ...spec, start: position, orientation };
    const ships = placeFleetShip(player.ships, ship);
    if (!ships) {
      setMessage("That ship does not fit there. Try another square or rotate it.");
      return;
    }
    setPlayer({ ships, shots: [] });
    setSelectedName(name);
    setMessage("");
  }

  function selectShip(name: string) {
    setSelectedName(name);
    const placed = player.ships.find((ship) => ship.name === name);
    if (placed) setOrientation(placed.orientation);
    setMessage("");
  }

  function returnShip(name: string) {
    setPlayer((previous) => ({ ...previous, ships: previous.ships.filter((ship) => ship.name !== name) }));
    setSelectedName(name);
    setOrientation("horizontal");
    setMessage("");
  }

  function rotateShip() {
    if (!selectedShip) return;
    const placed = player.ships.find((ship) => ship.name === selectedShip.name);
    const nextOrientation = (placed?.orientation ?? orientation) === "horizontal" ? "vertical" : "horizontal";
    if (placed) {
      const ships = placeFleetShip(player.ships, { ...placed, orientation: nextOrientation });
      if (!ships) {
        setMessage("That ship cannot rotate here. Move it to an open area first.");
        return;
      }
      setPlayer({ ...player, ships });
    }
    setOrientation(nextOrientation);
    setMessage("");
  }

  function beginDrag(event: DragStartEvent) {
    const name = String(event.active.id);
    const spec = FLEET.find((ship) => ship.name === name);
    if (!spec) return;
    const placed = player.ships.find((ship) => ship.name === name);
    const eventWithPosition = event.activatorEvent;
    const target = eventWithPosition.target;
    const rect = (target instanceof Element ? target.closest("button")?.getBoundingClientRect() : null) ?? event.active.rect.current.initial;
    const x = "clientX" in eventWithPosition && typeof eventWithPosition.clientX === "number" ? eventWithPosition.clientX : rect?.left ?? 0;
    const y = "clientY" in eventWithPosition && typeof eventWithPosition.clientY === "number" ? eventWithPosition.clientY : rect?.top ?? 0;
    const verticalSource = event.active.data.current?.source === "board" && placed?.orientation === "vertical";
    const relative = verticalSource ? y - (rect?.top ?? y) : x - (rect?.left ?? x);
    const dimension = verticalSource ? rect?.height : rect?.width;
    setGrabbedIndex(dimension ? Math.max(0, Math.min(spec.length - 1, Math.floor(relative / dimension * spec.length))) : 0);
    setDragAnchor({ x: x - (rect?.left ?? x), y: y - (rect?.top ?? y) });
    selectShip(name);
    setDraggedName(name);
  }

  function finishDrag(event: DragEndEvent) {
    const name = String(event.active.id);
    const position = dropPosition(event);
    setDraggedName(null);
    setHovered(null);
    if (event.active.data.current?.source === "board" && event.over?.data.current?.fleetName === name) {
      returnShip(name);
      return;
    }
    if (!position) {
      setMessage("Drop the ship on your board or its fleet slot.");
      return;
    }
    placeShip(name, dragStartPosition(position));
  }

  function start() {
    if (player.ships.length !== FLEET.length) return;
    setEnemy({ ships: randomFleet(), shots: [] });
    setHistory([]);
    setMessage("");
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
    setOrientation("horizontal");
    setSelectedName(FLEET[0].name);
    setDraggedName(null);
    setHovered(null);
    setHistory([]);
    setMessage("");
  }

  const setup = phase === "setup";
  const selectedPlaced = player.ships.some((ship) => ship.name === selectedName);
  const status = setup ? selectedShip ? selectedPlaced ? `${selectedShip.name} selected. Drag it to move or rotate it.` : `Place your ${selectedShip.name} (${selectedShip.length} squares).` : "Select a ship to move it, or start the battle."
    : phase === "player" ? "Your turn. Choose a square on the enemy board."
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
        <p className={styles.status} aria-live="polite">{status} {message && <span className={styles.error}>{message}</span>}</p>
        {setup && <div className={styles.controls}>
          <button className={`${styles.secondary} ${styles.rotateButton}`} type="button" disabled={!selectedShip} onClick={rotateShip}>Rotate {selectedShip?.name ?? "ship"} ({orientation}) <FontAwesomeIcon icon={faRotate} aria-hidden="true" /></button>
          <button className={styles.secondary} type="button" onClick={() => { setPlayer({ ships: randomFleet(), shots: [] }); setSelectedName(null); setMessage(""); }}>Random fleet</button>
          <button className={styles.primary} type="button" disabled={player.ships.length !== FLEET.length} onClick={start}>Start battle <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></button>
        </div>}
        <DndContext id="fleet-placement" sensors={sensors} collisionDetection={pointerWithin}
          accessibility={{
            screenReaderInstructions: { draggable: "Drag a ship to the board or back to its fleet slot. You can also select a ship and a square, or use its return button." },
            announcements: {
              onDragStart: ({ active }) => `Picked up ${active.id}.`,
              onDragOver: ({ active, over }) => {
                if (over?.data.current?.fleetName === active.id) return `${active.id} over its fleet slot.`;
                const position = dropPosition({ over });
                if (!position) return `${active.id} is outside the board.`;
                const start = dragStartPosition(position);
                return start.row < 0 || start.col < 0 ? `${active.id} extends outside the board.` : `${active.id} over ${coordinate(start)}.`;
              },
              onDragEnd: ({ active, over }) => {
                if (active.data.current?.source === "board" && over?.data.current?.fleetName === active.id) return `${active.id} returned to the fleet.`;
                const position = dropPosition({ over });
                const ship = FLEET.find((item) => item.name === active.id);
                if (!position || !ship) return "Ship was not placed.";
                const start = dragStartPosition(position);
                return placeFleetShip(player.ships, { ...ship, start, orientation })
                  ? `${ship.name} placed at ${coordinate(start)}.` : `Cannot place ${ship.name} there.`;
              },
              onDragCancel: ({ active }) => `${active.id} placement cancelled.`,
            },
          }}
          onDragStart={beginDrag}
          onDragOver={(event) => setHovered(dropPosition(event))}
          onDragEnd={finishDrag}
          onDragCancel={() => { setDraggedName(null); setHovered(null); setMessage("Ship placement cancelled."); }}>
        <div className={`${styles.boards} ${setup ? styles.setupBoards : ""}`}>
          {!setup && <BoardPanel eyebrow="YOUR TARGET" title="Enemy waters" status={`${enemy.ships.filter((ship) => !isSunk(ship, enemy.shots)).length} ships left`}>
            <SeaBoard board={enemy} reveal={phase === "lost"} highlightSunk disabled={phase !== "player"} onSelect={attack} label="Enemy waters" />
          </BoardPanel>}
          <BoardPanel eyebrow={setup ? "PLACE YOUR SHIPS" : "DEFEND YOUR FLEET"} title="Your waters" status={setup ? `${player.ships.length} / 5 placed` : `${player.ships.filter((ship) => !isSunk(ship, player.shots)).length} ships left`}>
            <SeaBoard board={player} reveal disabled={!setup || !selectedShip} placement={setup} preview={preview}
              selectedShip={selectedName} onSelectShip={selectShip} boardRef={boardRef}
              onSelect={(position) => { if (selectedShip) placeShip(selectedShip.name, position); }} label="Your waters" />
          </BoardPanel>
          <aside className={`${styles.sidebar} ${setup ? styles.placementSidebar : ""}`}>
            <p className={styles.eyebrow}>{setup ? "YOUR FLEET" : "CAPTAIN’S LOG"}</p>
            <h2>{setup ? "Five ships." : "Recent shots."}</h2>
            {setup ? <FleetPlacement ships={player.ships} selected={selectedName} dragged={draggedName} cellSize={cellSize} onSelect={selectShip} onReturn={returnShip} />
              : history.length ? <ol className={styles.history}>{history.slice(0, 8).map((entry, index) => <li key={`${history.length - index}-${entry}`}>{entry}</li>)}</ol> : <p className={styles.muted}>Your shots will appear here.</p>}
            <p className={styles.hint}>{setup ? "Drag a ship onto the board, move it, or return it to its fleet slot. Select a ship and use Rotate to turn it, or select a square to place it. Ships may touch, but cannot overlap." : "Hit every square of a ship to sink it."}</p>
          </aside>
        </div>
        <DragOverlay dropAnimation={null}
          style={{ width: cellSize * (orientation === "horizontal" ? draggedShip?.length ?? 1 : 1), height: cellSize * (orientation === "vertical" ? draggedShip?.length ?? 1 : 1) }}
          modifiers={[({ transform }) => ({
            ...transform,
            x: transform.x + dragAnchor.x - cellSize * (orientation === "horizontal" ? grabbedIndex + .5 : .5),
            y: transform.y + dragAnchor.y - cellSize * (orientation === "vertical" ? grabbedIndex + .5 : .5),
          })]}>
          {draggedShip ? <div className={styles.dragPreview}><ShipIcon name={draggedShip.name} vertical={orientation === "vertical"} /></div> : null}
        </DragOverlay>
        </DndContext>
      </div>
    </main>
  );
}
