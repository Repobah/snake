# Classic Snake

Minimal browser-based Snake built with plain HTML, CSS, and JavaScript. No external dependencies are required.

## Run

1. Start a local server:

   ```bash
   npm start
   ```

   Or run:

   ```bash
   python3 -m http.server 8000
   ```

2. Open `http://localhost:8000`.

## Test

Run the logic tests with:

```bash
npm test
```

## Manual Verification Checklist

- Movement works with arrow keys and `W`, `A`, `S`, `D`.
- On-screen controls move the snake on touch/click devices.
- The snake cannot reverse directly into itself.
- Eating food increases the score and grows the snake by one segment.
- Hitting a wall ends the game.
- Running into the snake body ends the game.
- `Pause` freezes the game and `Resume` continues it.
- `Restart` resets the board, score, and game-over state.
