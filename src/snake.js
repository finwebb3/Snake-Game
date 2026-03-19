// Starting grid positions (in tile coordinates).
// `playerStart` is where the "player/head" begins.
// `snakeStart` is the initial snake body layout.
export const playerStart = { x: 4, y: 4 };
export const snakeStart = [
  { x: playerStart.x, y: playerStart.y },
  { x: playerStart.x - 1, y: playerStart.y },
  { x: playerStart.x - 2, y: playerStart.y }
];

export let snake = snakeStart.map(part => ({ ...part }));
export let direction = { x: 1, y: 0 };
let growthQueue = 0;

export function resetSnake() {
  // Reset snake + direction back to the initial start.
  snake = snakeStart.map(part => ({ ...part }));
  direction = { x: 1, y: 0 };
  growthQueue = 0;
}

export function moveSnake({ grow = false, growAmount = 0 } = {}) {
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const totalGrow = (grow ? 1 : 0) + growAmount;
  growthQueue += totalGrow;

  snake.unshift(head);

  // If we still have growth queued, don't remove the tail this tick.
  if (growthQueue > 0) {
    growthQueue -= 1;
  } else {
    snake.pop();
  }
}