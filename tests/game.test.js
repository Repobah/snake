import test from "node:test";
import assert from "node:assert/strict";

import {
  advanceTick,
  createInitialState,
  pauseGame,
  queueDirection,
  restartGame,
  resumeGame,
  spawnPacket
} from "../src/game.js";

function createState(overrides = {}) {
  return {
    rows: 8,
    columns: 8,
    quota: 4,
    snake: [
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 4 }
    ],
    direction: "right",
    pendingDirection: "right",
    relay: { x: 4, y: 4 },
    packet: { x: 6, y: 6 },
    blockers: [],
    score: 0,
    payload: 0,
    deliveries: 0,
    threatLevel: 0,
    status: "playing",
    ...overrides
  };
}

test("courier advances one cell in the active direction", () => {
  const state = createInitialState({ rows: 8, columns: 8, random: () => 0 });
  const nextState = advanceTick(state);

  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
  assert.equal(nextState.score, 0);
  assert.equal(nextState.payload, 0);
});

test("queued direction applies on the next tick and direct reversal is ignored", () => {
  const state = createInitialState({ rows: 8, columns: 8, random: () => 0 });
  const queued = queueDirection(state, "up");
  const blockedReverse = queueDirection(queued, "left");
  const nextState = advanceTick(blockedReverse);

  assert.equal(blockedReverse.pendingDirection, "up");
  assert.deepEqual(nextState.snake[0], { x: 4, y: 3 });
  assert.equal(nextState.direction, "up");
});

test("collecting a packet grows the trail and increases payload", () => {
  const state = createState({
    rows: 6,
    columns: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 }
    ],
    relay: { x: 2, y: 2 },
    packet: { x: 3, y: 2 }
  });

  const nextState = advanceTick(state, { random: () => 0 });

  assert.equal(nextState.score, 0);
  assert.equal(nextState.payload, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 3, y: 2 });
  assert.notDeepEqual(nextState.packet, { x: 3, y: 2 });
});

test("returning to relay banks payload, compresses trail, and raises threat", () => {
  const state = createState({
    snake: [
      { x: 4, y: 2 },
      { x: 4, y: 1 },
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    direction: "down",
    pendingDirection: "down",
    relay: { x: 4, y: 3 },
    packet: { x: 0, y: 0 },
    payload: 2
  });

  const nextState = advanceTick(state, { random: () => 0 });

  assert.equal(nextState.score, 2);
  assert.equal(nextState.payload, 0);
  assert.equal(nextState.deliveries, 1);
  assert.equal(nextState.threatLevel, 1);
  assert.equal(nextState.snake.length, 3);
  assert.deepEqual(nextState.snake[0], { x: 4, y: 3 });
  assert.equal(nextState.blockers.length, 1);
  assert.equal(nextState.status, "playing");
});

test("hitting the quota clears the sector", () => {
  const state = createState({
    quota: 1,
    snake: [
      { x: 4, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 2 }
    ],
    direction: "down",
    pendingDirection: "down",
    relay: { x: 4, y: 3 },
    payload: 1
  });

  const nextState = advanceTick(state, { random: () => 0 });

  assert.equal(nextState.deliveries, 1);
  assert.equal(nextState.status, "sector-clear");
});

test("packet never spawns on the courier, relay, or blockers", () => {
  const packet = spawnPacket({
    rows: 3,
    columns: 3,
    snake: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 }
    ],
    relay: { x: 2, y: 1 },
    blockers: [{ x: 0, y: 2 }],
    random: () => 0
  });

  assert.deepEqual(packet, { x: 1, y: 2 });
});

test("wall collision sets game over", () => {
  const state = createState({
    rows: 4,
    columns: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    relay: { x: 2, y: 2 }
  });

  const nextState = advanceTick(state);

  assert.equal(nextState.status, "game-over");
});

test("self collision sets game over", () => {
  const state = createState({
    rows: 6,
    columns: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 }
    ],
    direction: "up",
    pendingDirection: "left",
    relay: { x: 5, y: 5 },
    packet: { x: 0, y: 5 }
  });

  const nextState = advanceTick(state);

  assert.equal(nextState.status, "game-over");
});

test("blocker collision sets game over", () => {
  const state = createState({
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 }
    ],
    blockers: [{ x: 3, y: 2 }]
  });

  const nextState = advanceTick(state);

  assert.equal(nextState.status, "game-over");
});

test("restart returns to a fresh initial state", () => {
  const state = createState({
    rows: 10,
    columns: 10,
    quota: 5,
    snake: [
      { x: 8, y: 8 },
      { x: 7, y: 8 }
    ],
    direction: "down",
    pendingDirection: "down",
    relay: { x: 5, y: 5 },
    packet: { x: 1, y: 1 },
    blockers: [{ x: 2, y: 2 }],
    score: 9,
    payload: 3,
    deliveries: 2,
    threatLevel: 2,
    status: "game-over"
  });

  const nextState = restartGame(state, { random: () => 0 });

  assert.equal(nextState.status, "playing");
  assert.equal(nextState.score, 0);
  assert.equal(nextState.payload, 0);
  assert.equal(nextState.deliveries, 0);
  assert.equal(nextState.threatLevel, 0);
  assert.equal(nextState.quota, 5);
  assert.equal(nextState.snake.length, 3);
  assert.deepEqual(nextState.snake[0], { x: 5, y: 5 });
});

test("pause and resume gate tick progression", () => {
  const state = createInitialState({ rows: 8, columns: 8, random: () => 0 });
  const paused = pauseGame(state);
  const pausedTick = advanceTick(paused);
  const resumed = resumeGame(paused);
  const resumedTick = advanceTick(resumed);

  assert.deepEqual(pausedTick, paused);
  assert.deepEqual(resumedTick.snake[0], { x: 5, y: 4 });
});
