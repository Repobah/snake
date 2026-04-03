import {
  advanceTick,
  createInitialState,
  getDeliveryMultiplier,
  pauseGame,
  queueDirection,
  restartGame,
  resumeGame,
  toKey
} from "./game.js";

const TICK_MS = 140;

const board = document.querySelector("#board");
const score = document.querySelector("#score");
const payload = document.querySelector("#payload");
const quota = document.querySelector("#quota");
const threat = document.querySelector("#threat");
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

function getStatusText(state) {
  if (state.status === "paused") {
    return "Paused. Pick a route, then resume when you are ready to move.";
  }

  if (state.status === "game-over") {
    return "Courier trace collapsed. Restart to run the sector again.";
  }

  if (state.status === "sector-clear") {
    return "Quota met. The sector is clear. Restart to run a fresh grid.";
  }

  if (state.payload === 0) {
    return "Collect packets, then return to the relay to bank your haul.";
  }

  const bankValue = state.payload * getDeliveryMultiplier(state);
  return `Payload ${state.payload}. Bank now for ${bankValue} points, or keep pushing through a tighter grid.`;
}

function render() {
  const snakeMap = new Set(gameState.snake.map(toKey));
  const blockerMap = new Set(gameState.blockers.map(toKey));
  const headKey = toKey(gameState.snake[0]);
  const relayKey = toKey(gameState.relay);
  const packetKey = gameState.packet ? toKey(gameState.packet) : null;

  cells.forEach((cell, index) => {
    const x = index % gameState.columns;
    const y = Math.floor(index / gameState.columns);
    const key = `${x},${y}`;

    cell.className = "cell";

    if (key === relayKey) {
      cell.classList.add("cell--relay");
    }

    if (blockerMap.has(key)) {
      cell.classList.add("cell--blocker");
    }

    if (packetKey && key === packetKey) {
      cell.classList.add("cell--packet");
    }

    if (snakeMap.has(key)) {
      cell.classList.add("cell--snake");
    }

    if (key === headKey) {
      cell.classList.add("cell--head");
    }
  });

  score.textContent = String(gameState.score);
  payload.textContent = String(gameState.payload);
  quota.textContent = `${gameState.deliveries} / ${gameState.quota}`;
  threat.textContent = String(gameState.threatLevel);
  status.textContent = getStatusText(gameState);
  pauseButton.textContent = gameState.status === "paused" ? "Resume" : "Pause";
  pauseButton.disabled = gameState.status === "game-over" || gameState.status === "sector-clear";
  restartButton.textContent = gameState.status === "sector-clear" ? "Run Again" : "Restart";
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
  if (gameState.status === "game-over" || gameState.status === "sector-clear") {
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
