export const GRID_SIZE = 16;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

export function createInitialState(options = {}) {
  const {
    rows = GRID_SIZE,
    columns = GRID_SIZE,
    random = Math.random
  } = options;

  const startX = Math.floor(columns / 2);
  const startY = Math.floor(rows / 2);
  const snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY }
  ];

  return {
    rows,
    columns,
    snake,
    direction: "right",
    pendingDirection: "right",
    food: spawnFood({ rows, columns, snake, random }),
    score: 0,
    status: "playing"
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  if (isOppositeDirection(state.direction, nextDirection)) {
    return state;
  }

  if (nextDirection === state.pendingDirection) {
    return state;
  }

  return {
    ...state,
    pendingDirection: nextDirection
  };
}

export function pauseGame(state) {
  if (state.status !== "playing") {
    return state;
  }

  return {
    ...state,
    status: "paused"
  };
}

export function resumeGame(state) {
  if (state.status !== "paused") {
    return state;
  }

  return {
    ...state,
    status: "playing"
  };
}

export function restartGame(state, options = {}) {
  return createInitialState({
    rows: state.rows,
    columns: state.columns,
    ...options
  });
}

export function advanceTick(state, options = {}) {
  if (state.status !== "playing") {
    return state;
  }

  const random = options.random ?? Math.random;
  const direction = state.pendingDirection;
  const movement = DIRECTIONS[direction];
  const nextHead = {
    x: state.snake[0].x + movement.x,
    y: state.snake[0].y + movement.y
  };
  const ateFood = positionsEqual(nextHead, state.food);
  const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);

  if (isWallCollision(nextHead, state.columns, state.rows) || isSelfCollision(nextHead, collisionBody)) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      status: "game-over"
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  const nextFood = ateFood
    ? spawnFood({
        rows: state.rows,
        columns: state.columns,
        snake: nextSnake,
        random
      })
    : state.food;

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food: nextFood,
    score: ateFood ? state.score + 1 : state.score,
    status: nextFood ? "playing" : "game-over"
  };
}

export function spawnFood({ rows, columns, snake, random = Math.random }) {
  const openCells = [];
  const occupied = new Set(snake.map(toKey));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const cell = { x, y };

      if (!occupied.has(toKey(cell))) {
        openCells.push(cell);
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function isOppositeDirection(currentDirection, nextDirection) {
  return (
    (currentDirection === "up" && nextDirection === "down") ||
    (currentDirection === "down" && nextDirection === "up") ||
    (currentDirection === "left" && nextDirection === "right") ||
    (currentDirection === "right" && nextDirection === "left")
  );
}

export function isWallCollision(position, columns, rows) {
  return position.x < 0 || position.x >= columns || position.y < 0 || position.y >= rows;
}

export function isSelfCollision(position, snake) {
  return snake.some((segment) => positionsEqual(segment, position));
}

export function positionsEqual(left, right) {
  if (!left || !right) {
    return false;
  }

  return left.x === right.x && left.y === right.y;
}

export function toKey(position) {
  return `${position.x},${position.y}`;
}
