import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import type { NextApiRequest, NextApiResponse } from "next";
import { io, type Socket } from "socket.io-client";
import socketHandler from "../pages/api/socket";
import { FLEET } from "./battleship";
import type { ClientEvents, ServerEvents } from "./socket-events";

test("socket rooms send private state and enforce turn order", async (t) => {
  const server = createServer((request, response) => {
    if (request.url === "/api/socket") socketHandler(request as NextApiRequest, response as NextApiResponse);
    else response.writeHead(404).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const clients: Socket<ServerEvents, ClientEvents>[] = [];
  t.after(async () => {
    clients.forEach((client) => client.disconnect());
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  });
  assert.equal((await fetch(`${url}/api/socket`)).status, 200);
  async function connect() {
    const client: Socket<ServerEvents, ClientEvents> = io(url, { transports: ["websocket"], forceNew: true });
    clients.push(client);
    await new Promise<void>((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
    });
    return client;
  }
  const alice = await connect();
  const created = await alice.timeout(5000).emitWithAck("room:create", { name: "Alice" });
  assert.ok(created.ok);
  const bob = await connect();
  const joined = await bob.timeout(5000).emitWithAck("room:join", { roomId: created.value.roomId, name: "Bob" });
  assert.ok(joined.ok);
  const ships = FLEET.map((ship, row) => ({ ...ship, start: { row: row * 2, col: 0 }, orientation: "horizontal" as const }));
  assert.ok((await alice.timeout(5000).emitWithAck("room:action", { type: "ready", ships })).ok);
  const state = new Promise<Parameters<ServerEvents["room:state"]>[0]>((resolve) => alice.once("room:state", resolve));
  assert.ok((await bob.timeout(5000).emitWithAck("room:action", { type: "ready", ships })).ok);
  const received = await state;
  assert.equal(received.phase, "playing");
  assert.deepEqual(received.opponent.ships, []);
  assert.equal((await bob.timeout(5000).emitWithAck("room:action", { type: "shot", position: { row: 0, col: 0 } })).ok, false);
  const update = new Promise<Parameters<ServerEvents["room:state"]>[0]>((resolve) => bob.once("room:state", resolve));
  assert.ok((await alice.timeout(5000).emitWithAck("room:action", { type: "shot", position: { row: 1, col: 5 } })).ok);
  assert.deepEqual((await update).own.shots, [{ row: 1, col: 5, hit: false }]);

  const replacement = await connect();
  const disconnected = new Promise<void>((resolve) => bob.once("disconnect", () => resolve()));
  const resumedState = new Promise<Parameters<ServerEvents["room:state"]>[0]>((resolve) => replacement.once("room:state", resolve));
  const resumed = await replacement.timeout(5000).emitWithAck("room:join", { roomId: created.value.roomId, token: joined.value.token });
  assert.ok(resumed.ok);
  const restored = await resumedState;
  assert.deepEqual(restored.own.shots, [{ row: 1, col: 5, hit: false }]);
  assert.deepEqual(restored.opponent.ships, []);
  await disconnected;
  assert.equal(bob.connected, false);
  assert.ok((await replacement.timeout(5000).emitWithAck("room:action", { type: "shot", position: { row: 1, col: 0 } })).ok);
});
