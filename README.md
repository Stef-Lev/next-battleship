# Next Battleship

Play Battleship against the CPU. Online multiplayer is planned but not yet available; see [TODO.md](./TODO.md).

Requires Node.js 20.9 or newer.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3009](http://localhost:3009).

## Rules

Place the five ships on your 10 × 10 board, manually or at random. Drag each ship onto the board, reposition it, or return it to its fleet slot. Select a ship and use Rotate to change its orientation before or after placement. Alternatively, select a ship and then a square, or use its fleet slot's return button, using the mouse, touch, or keyboard. Ships may touch but cannot overlap. Take turns firing at one square; a ship sinks when all its squares are hit. The first player to sink the opposing fleet wins.

During solo play, the audio settings button controls music and sound effects independently. The music starts after a game-page interaction, as required by browser autoplay policies. Your volume and mute choices are saved in this browser.

Audio assets live in `public/audio`: `music.mp3` loops during play, `hit.mp3` plays for a hit, and `bomb.mp3` plays when a ship sinks.

Run `npm run lint`, `npm test`, and `npm run build` to validate the project.
