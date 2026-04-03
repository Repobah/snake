export const GRID_SIZE = 16;
export const START_LENGTH = 3;
export const DEFAULT_QUOTA = 4;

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
    quota = DEFAULT_QUOTA,
    random = Math.random
  } = options;

  const startX = Math.floor(columns / 2);
  const startY = Math.floor(rows / 2);
  const relay = { x: startX, y: startY };
  const snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY }
  ];
  const blockers = [];

  return {
    rows,
    columns,
    quota,
    snake,
    direction: "right",
    pendingDirection: "right",
    relay,
    packet: spawnPacket({ rows, columns, snake, relay, blockers, random }),
    blockers,
    score: 0,
    payload: 0,
    deliveries: 0,
    threatLevel: 0,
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
    quota: state.quota,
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
  const collectedPacket = positionsEqual(nextHead, state.packet);
  const collisionBody = collectedPacket ? state.snake : state.snake.slice(0, -1);

  if (
    isWallCollision(nextHead, state.columns, state.rows) ||
    isSelfCollision(nextHead, collisionBody) ||
    isBlockerCollision(nextHead, state.blockers)
  ) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      status: "game-over"
    };
  }

  let nextSnake = [nextHead, ...state.snake];

  if (!collectedPacket) {
    nextSnake.pop();
  }

  let nextPacket = collectedPacket
    ? spawnPacket({
        rows: state.rows,
        columns: state.columns,
        snake: nextSnake,
        relay: state.relay,
        blockers: state.blockers,
        random
      })
    : state.packet;
  let nextPayload = collectedPacket ? state.payload + 1 : state.payload;
  let nextScore = state.score;
  let nextDeliveries = state.deliveries;
  let nextThreatLevel = state.threatLevel;
  let nextBlockers = state.blockers;

  if (positionsEqual(nextHead, state.relay) && nextPayload > 0) {
    nextScore += nextPayload * getDeliveryMultiplier(state);
    nextDeliveries += 1;
    nextThreatLevel += 1;
    nextPayload = 0;
    nextSnake = compressSnake(nextSnake);
    nextBlockers = addBlocker({
      rows: state.rows,
      columns: state.columns,
      snake: nextSnake,
      relay: state.relay,
      packet: nextPacket,
      blockers: state.blockers,
      random
    });

    if (!nextPacket) {
      nextPacket = spawnPacket({
        rows: state.rows,
        columns: state.columns,
        snake: nextSnake,
        relay: state.relay,
        blockers: nextBlockers,
        random
      });
    }
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    packet: nextPacket,
    blockers: nextBlockers,
    score: nextScore,
    payload: nextPayload,
    deliveries: nextDeliveries,
    threatLevel: nextThreatLevel,
    status: getNextStatus({
      ...state,
      packet: nextPacket,
      deliveries: nextDeliveries,
      payload: nextPayload
    })
  };
}

export function spawnPacket({ rows, columns, snake, relay, blockers = [], random = Math.random }) {
  return pickOpenCell({
    rows,
    columns,
    snake,
    relay,
    blockers,
    random
  });
}

export function spawnBlocker({
  rows,
  columns,
  snake,
  relay,
  packet,
  blockers = [],
  random = Math.random
}) {
  return pickOpenCell({
    rows,
    columns,
    snake,
    relay,
    blockers,
    packet,
    random
  });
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

export function isBlockerCollision(position, blockers) {
  return blockers.some((blocker) => positionsEqual(blocker, position));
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

export function getDeliveryMultiplier(state) {
  return Math.max(1, state.threatLevel + 1);
}

function compressSnake(snake) {
  return snake.slice(0, Math.min(START_LENGTH, snake.length));
}

function addBlocker({ rows, columns, snake, relay, packet, blockers, random }) {
  const blocker = spawnBlocker({
    rows,
    columns,
    snake,
    relay,
    packet,
    blockers,
    random
  });

  return blocker ? [...blockers, blocker] : blockers;
}

function getNextStatus(state) {
  if (state.deliveries >= state.quota) {
    return "sector-clear";
  }

  if (!state.packet && state.payload === 0) {
    return "sector-clear";
  }

  return "playing";
}

function pickOpenCell({
  rows,
  columns,
  snake,
  relay,
  blockers = [],
  packet,
  random = Math.random
}) {
  const openCells = [];
  const blocked = new Set(snake.map(toKey));

  if (relay) {
    blocked.add(toKey(relay));
  }

  if (packet) {
    blocked.add(toKey(packet));
  }

  blockers.forEach((blocker) => {
    blocked.add(toKey(blocker));
  });

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const cell = { x, y };

      if (!blocked.has(toKey(cell))) {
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
