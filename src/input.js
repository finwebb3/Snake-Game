import { direction } from "./snake.js";
import { startOrRestart } from "./game.js";
import { togglePause } from "./game.js";

window.addEventListener("keydown", (e) => {
  const overlay = document.getElementById("overlay");
  const isOverlayHidden = overlay && overlay.classList.contains("hidden");

  // Pause/resume: P or Space (should work even when overlay is visible).
  if (e.key === "p" || e.key === "P" || e.key === " ") {
    e.preventDefault();
    togglePause();
    return;
  }

  // Start on first key press, restart after game over.
  // If overlay is visible, any key starts/restarts; don't pause on that first key.
  if (!isOverlayHidden) {
    startOrRestart();
    return;
  }

  // Prevent arrow keys from scrolling the page while playing.
  const isArrow = e.key.startsWith("Arrow");
  if (isArrow) e.preventDefault();

  // Disallow reversing into yourself (e.g., Up cannot follow Down).
  if (e.key === "ArrowUp" && direction.y !== 1) {
    direction.x = 0;
    direction.y = -1;
  }
  if (e.key === "ArrowDown" && direction.y !== -1) {
    direction.x = 0;
    direction.y = 1;
  }
  if (e.key === "ArrowLeft" && direction.x !== 1) {
    direction.x = -1;
    direction.y = 0;
  }
  if (e.key === "ArrowRight" && direction.x !== -1) {
    direction.x = 1;
    direction.y = 0;
  }
});