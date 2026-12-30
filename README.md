# BrainPuzzles

A React Native app built with Expo and TypeScript, featuring Mini Sudoku,
Tower of Hanoi, and Unblock Me.

All game sections on the home screen start collapsed. Each screen includes a
developer attribution at the bottom.

## Requirements

- Node.js 20 or newer
- npm

## Run the app

```sh
npm install
npx expo start
```

Open the project in Expo Go by scanning the QR code, or press `i` or `a` in the
terminal to launch an available iOS or Android simulator.

## Available scripts

- `npm start` — start the Expo development server
- `npm run ios` — start on the iOS simulator
- `npm run android` — start on the Android emulator
- `npm run web` — start the web version
- `npm run typecheck` — check TypeScript types
- `npm run lint` — check code style

## Mini Sudoku

The **Mini Sudoku** home section can be expanded or collapsed. Choose
**Relax mode** or **Challenge mode** to play. Relax mode starts with more
numbers filled in; Challenge mode starts with fewer. Both modes include 4×4,
6×6, and 9×9 puzzles. In-game, switch puzzle sizes using the selector. Tap an
empty square and choose a number. Fill each row, column, and box without
repeating numbers: 4×4 uses 2×2 boxes, 6×6 uses 2×3 boxes, and 9×9 uses 3×3
boxes. Repeated numbers are highlighted immediately, and solving the board
shows success automatically. Use the **?** button for instructions, **Undo**
to reverse the last move, and **Home** to return to mode selection.

Each app launch starts with fresh, uniquely solvable puzzles. Use **New puzzle**
to generate another one for the selected size, or **Start over** to reset the
current board.

## Tower of Hanoi

Choose 3, 4, 5, 6, or 7 disks. Seven disks is an extreme challenge. Tap a peg
to pick up its top disk, then tap a destination peg. Move the full stack to the
last peg without placing a larger disk on a smaller one. The game tracks your
moves and shows the minimum needed to solve the selected size.

## Unblock Me

Choose 4, 5, or 6 obstacle bricks (in addition to the red car). A fresh,
solvable layout is generated when the game opens or when you choose **New
puzzle**; **Replay** restores the current layout. Drag each brick along its
orientation; it snaps to the nearest legal cell and cannot overlap another
brick or leave the 6×6 board. The game counts cells moved and celebrates when
the red car reaches the exit. Screen-reader users can move bricks with their
accessibility actions.
