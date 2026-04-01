import {
  advanceTick,
  createInitialState,
  pauseGame,
  queueDirection,
  restartGame,
  resumeGame,
  toKey
} from "./game.js";

const TICK_MS = 140;
const stateLabels = {
  playing: "Use arrow keys or WASD to move.",
  paused: "Paused. Press resume or tap the board controls to keep going.",
  "game-over": "Game over. Press restart to play again."
};

const board = document.querySelector("#board");
const score = document.querySelector("#score");
const status = document.querySelector("#status");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let gameState = createInitialState();
const cells = createBoard(board, gameState.rows, gameState.columns);

function createBoard(container, rows, columns) {
  container.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  const nextCells = [];

  for (let index = 0; index < rows * columns; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    container.appendChild(cell);
    nextCells.push(cell);
  }

  return nextCells;
}

function render() {
  const snakeMap = new Set(gameState.snake.map(toKey));
  const headKey = toKey(gameState.snake[0]);
  const foodKey = gameState.food ? toKey(gameState.food) : null;

  cells.forEach((cell, index) => {
    const x = index % gameState.columns;
    const y = Math.floor(index / gameState.columns);
    const key = `${x},${y}`;

    cell.className = "cell";

    if (snakeMap.has(key)) {
      cell.classList.add("cell--snake");
    }

    if (key === headKey) {
      cell.classList.add("cell--head");
    }

    if (foodKey && key === foodKey) {
      cell.classList.add("cell--food");
    }
  });

  score.textContent = String(gameState.score);
  status.textContent = stateLabels[gameState.status];
  pauseButton.textContent = gameState.status === "paused" ? "Resume" : "Pause";
  pauseButton.disabled = gameState.status === "game-over";
}

function setDirection(direction) {
  const wasPaused = gameState.status === "paused";
  gameState = queueDirection(gameState, direction);

  if (wasPaused) {
    gameState = resumeGame(gameState);
  }

  render();
}

function tick() {
  const nextState = advanceTick(gameState);

  if (nextState !== gameState) {
    gameState = nextState;
    render();
  }
}

function togglePause() {
  if (gameState.status === "game-over") {
    return;
  }

  gameState = gameState.status === "paused" ? resumeGame(gameState) : pauseGame(gameState);
  render();
}

function resetGame() {
  gameState = restartGame(gameState);
  render();
}

function handleKeydown(event) {
  const directionMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right"
  };

  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    resetGame();
    return;
  }

  const direction = directionMap[event.key];

  if (!direction) {
    return;
  }

  event.preventDefault();
  setDirection(direction);
}

pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", resetGame);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.direction;

    if (direction) {
      setDirection(direction);
    }
  });
});

document.addEventListener("keydown", handleKeydown);
window.setInterval(tick, TICK_MS);

render();
