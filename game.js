const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const gameArea = document.querySelector(".game-area");

if (!context) {
  throw new Error("Unable to initialize the game canvas.");
}

const game = {
  width: 0,
  height: 0,
  elapsed: 0,
  lastFrameTime: 0,
};

function resizeCanvas() {
  const bounds = gameArea.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  game.width = bounds.width;
  game.height = bounds.height;
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function update(deltaTime) {
  game.elapsed += deltaTime;
}

function render() {
  context.clearRect(0, 0, game.width, game.height);
  context.fillStyle = "#182630";
  context.fillRect(0, 0, game.width, game.height);

  context.fillStyle = "#c8d6df";
  context.font = "16px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Your game starts here", game.width / 2, game.height / 2);
}

function gameLoop(timestamp) {
  const deltaTime = game.lastFrameTime
    ? Math.min((timestamp - game.lastFrameTime) / 1000, 0.1)
    : 0;

  game.lastFrameTime = timestamp;
  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(gameArea);
resizeCanvas();
window.requestAnimationFrame(gameLoop);
