"use client";

import { useEffect, useRef, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/core";
import { faArrowRight, faRotate } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { canPlace, cells, coordinate, FLEET, placeFleetShip, randomFleet, SIZE, type Orientation, type Position, type Ship } from "../../utils/battleship";
import BoardPanel from "../BoardPanel/BoardPanel";
import FleetPlacement from "../FleetPlacement/FleetPlacement";
import SeaBoard from "../SeaBoard/SeaBoard";
import ShipIcon from "../ShipIcon/ShipIcon";
import styles from "../../app/single/page.module.css";

type Props = {
  ships: Ship[];
  onChange: (ships: Ship[]) => void;
  onReady: () => void;
  readyLabel: string;
  readyDisabled?: boolean;
};

function dropPosition(event: Pick<DragEndEvent, "over"> | Pick<DragOverEvent, "over">): Position | null {
  const position: unknown = event.over?.data.current?.position;
  if (typeof position !== "object" || position === null || !("row" in position) || !("col" in position) ||
      typeof position.row !== "number" || typeof position.col !== "number" ||
      !Number.isInteger(position.row) || !Number.isInteger(position.col)) return null;
  return { row: position.row, col: position.col };
}

export default function FleetSetup({ ships, onChange, onReady, readyLabel, readyDisabled = false }: Props) {
  const [orientation, setOrientation] = useState<Orientation>("horizontal");
  const [message, setMessage] = useState("");
  const [selectedName, setSelectedName] = useState<string | null>(FLEET[0].name);
  const [draggedName, setDraggedName] = useState<string | null>(null);
  const [hovered, setHovered] = useState<Position | null>(null);
  const [grabbedIndex, setGrabbedIndex] = useState(0);
  const [dragAnchor, setDragAnchor] = useState({ x: 0, y: 0 });
  const [cellSize, setCellSize] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const selectedShip = FLEET.find((ship) => ship.name === selectedName);
  const draggedShip = FLEET.find((ship) => ship.name === draggedName);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const observer = new ResizeObserver(([entry]) => setCellSize(entry.contentRect.width / SIZE));
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  function dragStartPosition(position: Position): Position {
    return {
      row: position.row - (orientation === "vertical" ? grabbedIndex : 0),
      col: position.col - (orientation === "horizontal" ? grabbedIndex : 0),
    };
  }
  const candidate: Ship | null = draggedShip && hovered ? { ...draggedShip, start: dragStartPosition(hovered), orientation } : null;
  const preview = candidate ? {
    cells: cells(candidate),
    valid: canPlace(ships.filter((ship) => ship.name !== candidate.name), candidate),
  } : null;

  function placeShip(name: string, position: Position) {
    const spec = FLEET.find((ship) => ship.name === name);
    if (!spec) return;
    const next = placeFleetShip(ships, { ...spec, start: position, orientation });
    if (!next) {
      setMessage("That ship does not fit there. Try another square or rotate it.");
      return;
    }
    onChange(next);
    setSelectedName(name);
    setMessage("");
  }

  function selectShip(name: string) {
    setSelectedName(name);
    const placed = ships.find((ship) => ship.name === name);
    if (placed) setOrientation(placed.orientation);
    setMessage("");
  }

  function returnShip(name: string) {
    onChange(ships.filter((ship) => ship.name !== name));
    setSelectedName(name);
    setOrientation("horizontal");
    setMessage("");
  }

  function rotateShip() {
    if (!selectedShip) return;
    const placed = ships.find((ship) => ship.name === selectedShip.name);
    const nextOrientation = (placed?.orientation ?? orientation) === "horizontal" ? "vertical" : "horizontal";
    if (placed) {
      const next = placeFleetShip(ships, { ...placed, orientation: nextOrientation });
      if (!next) {
        setMessage("That ship cannot rotate here. Move it to an open area first.");
        return;
      }
      onChange(next);
    }
    setOrientation(nextOrientation);
    setMessage("");
  }

  function beginDrag(event: DragStartEvent) {
    const name = String(event.active.id);
    const spec = FLEET.find((ship) => ship.name === name);
    if (!spec) return;
    const placed = ships.find((ship) => ship.name === name);
    const input = event.activatorEvent;
    const target = input.target;
    const rect = (target instanceof Element ? target.closest("button")?.getBoundingClientRect() : null) ?? event.active.rect.current.initial;
    const x = "clientX" in input && typeof input.clientX === "number" ? input.clientX : rect?.left ?? 0;
    const y = "clientY" in input && typeof input.clientY === "number" ? input.clientY : rect?.top ?? 0;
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
    } else if (position) {
      placeShip(name, dragStartPosition(position));
    } else {
      setMessage("Drop the ship on your board or its fleet slot.");
    }
  }

  const selectedPlaced = ships.some((ship) => ship.name === selectedName);
  const status = selectedShip ? selectedPlaced ? `${selectedShip.name} selected. Drag it to move or rotate it.` : `Place your ${selectedShip.name} (${selectedShip.length} squares).` : "Select a ship to move it, or start the battle.";

  return <>
    <p className={styles.status} aria-live="polite">{status} {message && <span className={styles.error}>{message}</span>}</p>
    <div className={styles.controls}>
      <button className={`${styles.secondary} ${styles.rotateButton}`} type="button" disabled={!selectedShip} onClick={rotateShip}>Rotate {selectedShip?.name ?? "ship"} ({orientation}) <FontAwesomeIcon icon={faRotate} aria-hidden="true" /></button>
      <button className={styles.secondary} type="button" onClick={() => { onChange(randomFleet()); setSelectedName(null); setMessage(""); }}>Random fleet</button>
      <button className={styles.primary} type="button" disabled={ships.length !== FLEET.length || readyDisabled} onClick={onReady}>{readyLabel} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></button>
    </div>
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
            return placeFleetShip(ships, { ...ship, start, orientation })
              ? `${ship.name} placed at ${coordinate(start)}.` : `Cannot place ${ship.name} there.`;
          },
          onDragCancel: ({ active }) => `${active.id} placement cancelled.`,
        },
      }}
      onDragStart={beginDrag} onDragOver={(event) => setHovered(dropPosition(event))}
      onDragEnd={finishDrag} onDragCancel={() => { setDraggedName(null); setHovered(null); setMessage("Ship placement cancelled."); }}>
      <div className={`${styles.boards} ${styles.setupBoards}`}>
        <BoardPanel eyebrow="PLACE YOUR SHIPS" title="Your waters" status={`${ships.length} / 5 placed`}>
          <SeaBoard board={{ ships, shots: [] }} reveal disabled={!selectedShip} placement preview={preview}
            selectedShip={selectedName} onSelectShip={selectShip} boardRef={boardRef}
            onSelect={(position) => { if (selectedShip) placeShip(selectedShip.name, position); }} label="Your waters" />
        </BoardPanel>
        <aside className={`${styles.sidebar} ${styles.placementSidebar}`}>
          <p className={styles.eyebrow}>YOUR FLEET</p><h2>Five ships.</h2>
          <FleetPlacement ships={ships} selected={selectedName} dragged={draggedName} cellSize={cellSize} onSelect={selectShip} onReturn={returnShip} />
          <p className={styles.hint}>Drag a ship onto the board, move it, or return it to its fleet slot. Select a ship and use Rotate to turn it, or select a square to place it. Ships may touch, but cannot overlap.</p>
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
  </>;
}
