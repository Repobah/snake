import test from "node:test";
import assert from "node:assert/strict";

import {
  advanceTick,
  createInitialState,
  pauseGame,
  queueDirection,
  restartGame,
  resumeGame,
  spawnFood
} from "../src/game.js";

test("snake advances one cell in the active direction", () => {
  const state = createInitialState({ rows: 8, columns: 8, random: () => 0 });
  const nextState = advanceTick(state);

  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
  assert.equal(nextState.score, 0);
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

test("eating food grows the snake and increases the score", () => {
  const state = {
    rows: 6,
    columns: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 }
    ],
    direction: "right",
    pendingDirection: "right",
    food: { x: 3, y: 2 },
    score: 0,
    status: "playing"
  };

  const nextState = advanceTick(state, { random: () => 0 });

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 3, y: 2 });
  assert.notDeepEqual(nextState.food, { x: 3, y: 2 });
});

test("food never spawns on the snake", () => {
  const food = spawnFood({
    rows: 3,
    columns: 3,
    snake: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 }
    ],
    random: () => 0
  });

  assert.deepEqual(food, { x: 2, y: 2 });
});

test("wall collision sets game over", () => {
  const state = {
    rows: 4,
    columns: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    direction: "right",
    pendingDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "playing"
  };

  const nextState = advanceTick(state);

  assert.equal(nextState.status, "game-over");
});

test("self collision sets game over", () => {
  const state = {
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
    food: { x: 5, y: 5 },
    score: 3,
    status: "playing"
  };

  const nextState = advanceTick(state);

  assert.equal(nextState.status, "game-over");
});

test("restart returns to a fresh initial state", () => {
  const state = {
    rows: 10,
    columns: 10,
    snake: [
      { x: 8, y: 8 },
      { x: 7, y: 8 }
    ],
    direction: "down",
    pendingDirection: "down",
    food: { x: 1, y: 1 },
    score: 9,
    status: "game-over"
  };

  const nextState = restartGame(state, { random: () => 0 });

  assert.equal(nextState.status, "playing");
  assert.equal(nextState.score, 0);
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
