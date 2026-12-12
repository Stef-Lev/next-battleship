import assert from "node:assert/strict";
import test from "node:test";
import { FLEET, type Ship } from "./battleship";
import { RoomError, RoomStore } from "./multiplayer";

const ships: Ship[] = FLEET.map((ship, row) => ({ ...ship, start: { row: row * 2, col: 0 }, orientation: "horizontal" }));

test("rooms validate fleets and keep opponents' unsunk ships private", () => {
  const rooms = new RoomStore();
  const host = rooms.create("Alice", "a");
  const guest = rooms.join(host.roomId, "Bob", undefined, "b");
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 0, col: 0 } }), /not your turn/);
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "rematch" }), /after the battle/);
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "ready", ships: ships.slice(1) }), RoomError);
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "ready", ships: ships.map((ship) => ({ ...ship, start: { row: 0, col: 0 } })) }), RoomError);
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "ready", ships: ships.map((ship) => ({ ...ship, length: 1 })) }), RoomError);
  rooms.act(host.roomId, host.player, "a", { type: "ready", ships });
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "ready", ships }), /already ready/);
  rooms.act(host.roomId, guest.player, "b", { type: "ready", ships });
  const hostState = rooms.state(host.roomId, host.player, "a");
  assert.deepEqual(hostState.own.ships, ships);
  assert.deepEqual(hostState.opponent.ships, []);
  assert.equal(hostState.phase, "playing");
  assert.throws(() => rooms.act(host.roomId, guest.player, "b", { type: "shot", position: { row: 0, col: 0 } }), /not your turn/);
  assert.throws(() => rooms.act(host.roomId, host.player, "wrong", { type: "shot", position: { row: 0, col: 0 } }), /no longer active/);
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 10, col: 0 } }), /untried/);

  for (let col = 0; col < 5; col++) {
    rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 0, col } });
    const enemy = rooms.state(host.roomId, host.player, "a").opponent;
    assert.equal(enemy.ships.length, col === 4 ? 1 : 0);
  }
  assert.throws(() => rooms.act(host.roomId, guest.player, "b", { type: "shot", position: { row: 9, col: 0 } }), /not your turn/);
  rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 1, col: 0 } });
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 1, col: 1 } }), /not your turn/);
  rooms.act(host.roomId, guest.player, "b", { type: "shot", position: { row: 9, col: 0 } });
  assert.equal(rooms.state(host.roomId, host.player, "a").opponent.ships[0].name, "Carrier");
  assert.throws(() => rooms.act(host.roomId, host.player, "a", { type: "shot", position: { row: 0, col: 0 } }), /untried/);
});

test("reconnection replaces the old socket and abandoned rooms expire", () => {
  const rooms = new RoomStore();
  const host = rooms.create("Alice", "a");
  const guest = rooms.join(host.roomId, "Bob", undefined, "b");
  assert.throws(() => rooms.join(host.roomId, "Eve", undefined, "e"), /two players/);
  assert.throws(() => rooms.join(host.roomId, undefined, "wrong", "e"), /no longer valid/);
  rooms.join(host.roomId, undefined, host.token, "new-a");
  assert.equal(rooms.disconnect(host.roomId, host.player, "a"), false);
  assert.throws(() => rooms.state(host.roomId, host.player, "a"), /no longer active/);
  rooms.disconnect(host.roomId, guest.player, "b");
  assert.equal(rooms.state(host.roomId, host.player, "new-a").players[1].connected, false);
  assert.throws(() => rooms.act(host.roomId, host.player, "new-a", { type: "shot", position: { row: 0, col: 0 } }), /Both players/);
  assert.deepEqual(rooms.prune(Date.now() + 60 * 60 * 1000 + 1), [host.roomId]);
  assert.throws(() => rooms.join(host.roomId, undefined, guest.token, "new-b"), /expired/);
});

test("a completed game requires both players to agree to a rematch", () => {
  const rooms = new RoomStore();
  const host = rooms.create("Alice", "a");
  const guest = rooms.join(host.roomId, "Bob", undefined, "b");
  rooms.act(host.roomId, host.player, "a", { type: "ready", ships });
  rooms.act(host.roomId, guest.player, "b", { type: "ready", ships });
  const targets = ships.flatMap((ship) => Array.from({ length: ship.length }, (_, col) => ({ row: ship.start.row, col })));
  targets.forEach((position) => rooms.act(host.roomId, host.player, "a", { type: "shot", position }));
  assert.equal(rooms.state(host.roomId, host.player, "a").winner, 0);
  rooms.act(host.roomId, host.player, "a", { type: "rematch" });
  assert.equal(rooms.state(host.roomId, guest.player, "b").phase, "finished");
  rooms.act(host.roomId, guest.player, "b", { type: "rematch" });
  const reset = rooms.state(host.roomId, host.player, "a");
  assert.equal(reset.phase, "setup");
  assert.deepEqual(reset.own.ships, []);
  assert.deepEqual(reset.rematch, [false, false]);
});
