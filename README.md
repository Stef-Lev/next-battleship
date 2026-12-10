# Next Battleship

Play Battleship against the CPU or a friend online.

Requires Node.js 20.9 or newer.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3009](http://localhost:3009).

## Rules

Place the five ships on your 10 × 10 board, manually or at random. Drag each ship onto the board, reposition it, or return it to its fleet slot. Select a ship and use Rotate to change its orientation before or after placement. Alternatively, select a ship and then a square, or use its fleet slot's return button, using the mouse, touch, or keyboard. Ships may touch but cannot overlap. Take turns firing at one square; a ship sinks when all its squares are hit. The first player to sink the opposing fleet wins.

During play, the audio settings button controls music and sound effects independently. The music starts after a game-page interaction, as required by browser autoplay policies. Your volume and mute choices are saved in this browser.

## Online multiplayer

Create a room, share the invite link with a friend, and confirm your fleets. The server validates placements and turns and sends each player only their own fleet and revealed opponent ships. Both players can request a rematch after the battle.

The room and player session are kept in memory and browser session storage respectively. Reconnect in the same tab using the invite link; unconfirmed fleet placement is not saved. Rooms expire after one hour with fewer than two connected players, and restarting the server removes all rooms.

Multiplayer requires a persistent Node.js server and a proxy that supports Socket.IO connections, including WebSocket upgrades. Serverless deployments and multiple independent server instances cannot share these in-memory rooms; use shared storage and suitable Socket.IO session routing before scaling.

Audio assets live in `public/audio`: `music.mp3` loops during play, `hit.mp3` plays for a hit, and `bomb.mp3` plays when a ship sinks.

Run `npm run lint`, `npm test`, and `npm run build` to validate the project.
