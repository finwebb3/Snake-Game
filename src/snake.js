export let snake = [{ x: 4, y: 4 }];
export let direction = { x: 1, y: 0 };

export function moveSnake() {
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  snake.unshift(head);
  snake.pop();
}