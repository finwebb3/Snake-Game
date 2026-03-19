import { direction } from "./snake.js";

window.addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && direction.y !== 1) direction.x = 0, direction.y = -1;
  if (e.key === "ArrowDown" && direction.y !== -1) direction.x = 0, direction.y = 1;
  if (e.key === "ArrowLeft" && direction.x !== 1) direction.x = -1, direction.y = 0;
  if (e.key === "ArrowRight" && direction.x !== -1) direction.x = 1, direction.y = 0;
});