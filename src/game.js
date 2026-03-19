console.log("game.js loaded");

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 25;
const GRID_SIZE = 36;

ctx.fillStyle = "#4CAF50";
ctx.fillRect(4 * TILE_SIZE, 4 * TILE_SIZE, TILE_SIZE, TILE_SIZE);

import { snake, moveSnake } from "./snake.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 25;

function drawSnake() {
  ctx.fillStyle = "#4CAF50";
  snake.forEach(part => {
    ctx.fillRect(part.x * TILE_SIZE, part.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  });
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  moveSnake();
  drawSnake();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);