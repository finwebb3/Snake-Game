import { snake, direction, moveSnake, resetSnake } from "./snake.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 25;
const GRID_SIZE = Math.floor(canvas.width / TILE_SIZE);

// Snake movement rate (lower = faster).
// Since we render with requestAnimationFrame, we gate `step()` by time.
const BASE_MOVE_INTERVAL_MS = 110;
const MIN_MOVE_INTERVAL_MS = 50;
const SPEED_UP_EVERY_POINTS = 5; // every N points, get faster
const SPEED_UP_AMOUNT_MS = 6; // how much the interval decreases each time

let score = 0;
const scoreEl = document.getElementById("score");
const highscoreEl = document.getElementById("highscore");

let foods = [];
let multipliers = [];
let scoreDoubled = false;
let lastMultiplierSpawnAt = 0;

const MULTIPLIER_SCORE = 2;
const MULTIPLIER_SPAWN_INTERVAL_MS = 5000;
const MAX_MULTIPLIERS = 1;
let running = false;
let gameOver = false;
let paused = false;

const overlayEl = document.getElementById("overlay");

const HIGH_SCORE_KEY = "snake_high_score";
let highScore = 0;
try {
  highScore = Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
} catch {
  // If localStorage is unavailable, just skip persistence.
  highScore = 0;
}
if (highscoreEl) highscoreEl.textContent = String(highScore);
let lastMoveAt = 0;

function getMoveIntervalMs() {
  const level = Math.floor(score / SPEED_UP_EVERY_POINTS);
  return Math.max(MIN_MOVE_INTERVAL_MS, BASE_MOVE_INTERVAL_MS - level * SPEED_UP_AMOUNT_MS);
}

function showOverlay(titleText) {
  if (!overlayEl) return;
  const h2 = overlayEl.querySelector("h2");
  if (h2) h2.textContent = titleText;
  overlayEl.classList.remove("hidden");
}

function hideOverlay() {
  if (!overlayEl) return;
  overlayEl.classList.add("hidden");
}

function randomInt(maxExclusive) {
  return Math.floor(Math.random() * maxExclusive);
}

function spawnFood() {
  // Pick a random empty tile (not occupied by the snake).
  // Limit attempts to avoid an infinite loop on extreme board states.
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  for (const m of multipliers) {
    occupied.add(`${m.x},${m.y}`);
  }
  for (const f of foods) {
    occupied.add(`${f.x},${f.y}`);
  }

  for (let attempt = 0; attempt < 2000; attempt++) {
    const x = randomInt(GRID_SIZE);
    const y = randomInt(GRID_SIZE);
    const key = `${x},${y}`;
    if (!occupied.has(key)) return { x, y };
  }

  // Fallback (should be rare): scan for the first free tile.
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) return { x, y };
    }
  }

  return { x: 0, y: 0 };
}

function drawFood() {
  ctx.fillStyle = "#FF3131";
  for (const f of foods) {
    ctx.fillRect(f.x * TILE_SIZE, f.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }
}

function spawnMultiplier(now) {
  // Spawn a multiplier tile in an empty spot.
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  for (const m of multipliers) {
    occupied.add(`${m.x},${m.y}`);
  }
  for (const f of foods) {
    occupied.add(`${f.x},${f.y}`);
  }

  for (let attempt = 0; attempt < 2000; attempt++) {
    const x = randomInt(GRID_SIZE);
    const y = randomInt(GRID_SIZE);
    const key = `${x},${y}`;
    if (!occupied.has(key)) {
      multipliers.push({ x, y, spawnedAt: now });
      return true;
    }
  }

  return false;
}

function drawMultipliers() {
  if (!multipliers.length) return;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.floor(TILE_SIZE / 3)}px JetBrains Mono, monospace`;

  for (const m of multipliers) {
    // Yellow tile background.
    ctx.fillStyle = "#FFD400";
    ctx.fillRect(m.x * TILE_SIZE, m.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);

    // Dark label in the center.
    ctx.fillStyle = "#111111";
    ctx.fillText(
      "2x",
      (m.x + 0.5) * TILE_SIZE,
      (m.y + 0.5) * TILE_SIZE
    );
  }
}

function drawSnake() {
  ctx.fillStyle = "#0E6FFF";
  for (const part of snake) {
    ctx.fillRect(part.x * TILE_SIZE, part.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }
}

function endGame() {
  running = false;
  gameOver = true;
  paused = false;
  showOverlay("Game Over - Press any key to restart");
}

export function startOrRestart() {
  // Don't restart while already running.
  if (running) return;

  gameOver = false;
  paused = false;
  running = true;
  lastMoveAt = performance.now();

  resetSnake();
  score = 0;
  if (scoreEl) scoreEl.textContent = "0";
  foods = [];
  for (let i = 0; i < 2; i++) {
    foods.push(spawnFood());
  }
  scoreDoubled = false;

  // Reset multipliers for a fresh run.
  multipliers = [];
  const now = performance.now();
  // Spawn the first multiplier immediately.
  lastMultiplierSpawnAt = now - MULTIPLIER_SPAWN_INTERVAL_MS;
  spawnMultiplier(now);

  hideOverlay();
}

export function togglePause() {
  if (!running || gameOver) return;

  paused = !paused;
  lastMoveAt = performance.now(); // avoid an immediate move after resuming

  if (paused) {
    showOverlay("Paused - Press P or Space to resume");
  } else {
    hideOverlay();
  }
}

function step() {
  const now = performance.now();

  // Predict where the next head will be.
  const nextHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // 2) Wall collision (classic: game over when leaving the board).
  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y >= GRID_SIZE;

  if (hitWall) {
    endGame();
    return;
  }

  const eatenFoodIndex = foods.findIndex(
    (f) => f.x === nextHead.x && f.y === nextHead.y
  );
  const willEat = eatenFoodIndex !== -1;

  // 3b) Multiplier collision (yellow 2x tiles).
  const hitMultiplierIndex = multipliers.findIndex(
    (m) => m.x === nextHead.x && m.y === nextHead.y
  );
  const hitMultiplier = hitMultiplierIndex !== -1;
  if (hitMultiplier) {
    // Activate 2x score for the rest of the game.
    scoreDoubled = true;
  }

  // 3) Self collision.
  // If we are NOT growing, the tail will move away this tick, so moving into
  // the current tail position is allowed.
  const willGrow = willEat || hitMultiplier;
  const bodyToCheck = willGrow ? snake : snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((part) => part.x === nextHead.x && part.y === nextHead.y);
  if (hitSelf) {
    endGame();
    return;
  }

  const growAmountFromMultiplier = hitMultiplier ? snake.length : 0;
  moveSnake({ grow: willEat, growAmount: growAmountFromMultiplier });
  if (hitMultiplier) {
    multipliers.splice(hitMultiplierIndex, 1);
    // Ensure there is always another multiplier soon after pickup.
    // By rewinding the timer, the spawn check will pass immediately.
    lastMultiplierSpawnAt = now - MULTIPLIER_SPAWN_INTERVAL_MS;
  }

  // 1) Eat + score
  if (willEat) {
    const scoreMult = scoreDoubled ? MULTIPLIER_SCORE : 1;
    score += scoreMult;
    if (scoreEl) scoreEl.textContent = String(score);

    if (score > highScore) {
      highScore = score;
      if (highscoreEl) highscoreEl.textContent = String(highScore);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
      } catch {
        // Ignore persistence failures.
      }
    }
    // Remove the eaten food and spawn a replacement (keep 2 foods on board).
    foods.splice(eatenFoodIndex, 1);
    foods.push(spawnFood());
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (running && !gameOver && !paused) {
    const now = performance.now();
    const moveIntervalMs = getMoveIntervalMs();
    if (now - lastMoveAt >= moveIntervalMs) {
      step();
      lastMoveAt = now;
    }

    // Keep at least 1 multiplier on the board.
    if (multipliers.length === 0) {
      if (now - lastMultiplierSpawnAt >= MULTIPLIER_SPAWN_INTERVAL_MS) {
        spawnMultiplier(now);
        lastMultiplierSpawnAt = now;
      }
    }
  }

  // Always draw current state (useful when paused/overlay is visible).
  drawSnake();
  drawFood();
  drawMultipliers();

  requestAnimationFrame(gameLoop);
}

// Initial state: show overlay and wait for first key press.
resetSnake();
score = 0;
if (scoreEl) scoreEl.textContent = "0";
foods = [];
for (let i = 0; i < 2; i++) {
  foods.push(spawnFood());
}
scoreDoubled = false;
multipliers = [];
const now = performance.now();
lastMultiplierSpawnAt = now - MULTIPLIER_SPAWN_INTERVAL_MS;
spawnMultiplier(now);
if (overlayEl) {
  showOverlay("Press any key to start");
}
requestAnimationFrame(gameLoop);