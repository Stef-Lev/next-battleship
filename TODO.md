# Battleship implementation checklist

## Game rules and shared model

- [ ] Define typed board, ship, placement, shot, player, and game-state models.
- [x] Implement the classic 10 × 10 grid and fleet: carrier (5), battleship (4), cruiser (3), submarine (3), and destroyer (2).
- [x] Implement ship placement validation, including bounds, overlap, and the agreed adjacency rule.
- [x] Implement shot resolution, hit/miss tracking, sunk-ship detection, turn changes, and win conditions.
- [x] Keep the rules engine independent of React and Socket.IO; cover it with focused unit tests.

## User experience

- [ ] Create the landing page and navigation for solo and multiplayer modes.
- [ ] Build responsive fleet placement and opposing-board views with clear ship, hit, miss, and sunk states.
- [x] Add ship orientation controls, placement feedback, and a way to confirm or reset a fleet.
- [x] Show turn status, remaining ships, shot history, and game-over/rematch actions accessibly.
- [x] Add instructions and explain the rules and controls.

## Solo play against CPU

- [x] Add a solo setup flow and CPU match lifecycle.
- [x] Implement legal random CPU fleet placement without revealing the opponent's ships during play.
- [x] Implement CPU targeting that avoids repeated shots and responds to hits.
- [ ] Test CPU placement, targeting, turn order, and end-of-game behavior.

## Online multiplayer

- [ ] Define shared, validated Socket.IO event types for room creation/joining, placement, shots, game updates, and rematches.
- [ ] Build room creation and joining flows with shareable invite codes and clear waiting/connection states.
- [ ] Keep multiplayer game state authoritative on the server; validate player identity, room membership, setup, turn, and shot coordinates there.
- [ ] Ensure each player receives only their own fleet plus public opponent information; never send unrevealed ship positions.
- [ ] Handle duplicate requests, disconnects, reconnects, expired rooms, and abandoned games.
- [ ] Add tests for socket event validation, turn enforcement, privacy, reconnects, and room lifecycle.
- [ ] Document that an in-memory room service requires a persistent Node.js server and a WebSocket-capable proxy; decide on shared storage before scaling to multiple instances.

## Quality and release

- [ ] Add automated tests for game rules, CPU behavior, and multiplayer flows.
- [ ] Run linting, tests, and a production build; manually verify mobile and desktop layouts.
- [ ] Document local setup, game rules, multiplayer limitations, and deployment requirements.
