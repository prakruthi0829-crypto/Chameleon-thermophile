const canvas = document.querySelector("#scene-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

const context = canvas.getContext("2d");
const menuScreen = document.querySelector("#menu-screen");
const gameScreen = document.querySelector("#game-screen");
const levelNumber = document.querySelector("#level-number");
const activeLevelName = document.querySelector("#active-level-name");
const instructionsDialog = document.querySelector("#instructions-dialog");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const volumeControl = document.querySelector("#volume-control");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!context || !menuScreen || !gameScreen || !levelNumber || !activeLevelName
  || !(instructionsDialog instanceof HTMLDialogElement)
  || !(soundToggle instanceof HTMLButtonElement)
  || !(volumeControl instanceof HTMLInputElement)) {
  throw new Error("The game menu could not be initialized.");
}

const levels = {
  canopy: { number: "01", name: "Verdant Canopy", color: "#9bc66e" },
  ember: { number: "02", name: "Emberstone Ridge", color: "#d98a54" },
  vent: { number: "03", name: "Thermal Vents", color: "#65b6a5" },
};

const scene = {
  width: 0,
  height: 0,
  selectedLevel: "canopy",
  particles: Array.from({ length: 58 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.7 + Math.random() * 2.2,
    drift: 0.35 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.2 + Math.random() * 0.55,
  })),
};

let audioContext;
let soundEnabled = true;
let volume = Number(volumeControl.value) / 100;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  scene.width = window.innerWidth;
  scene.height = window.innerHeight;
  canvas.width = Math.round(scene.width * pixelRatio);
  canvas.height = Math.round(scene.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawBackground(timestamp) {
  const level = levels[scene.selectedLevel];
  const width = scene.width;
  const height = scene.height;
  const time = reducedMotion.matches ? 0 : timestamp / 1000;
  const glowX = width * (0.72 + Math.sin(time * 0.12) * 0.035);
  const glowY = height * (0.39 + Math.cos(time * 0.16) * 0.04);
  const background = context.createLinearGradient(0, 0, width, height);

  background.addColorStop(0, "#111b18");
  background.addColorStop(0.52, "#17231c");
  background.addColorStop(1, "#101918");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(glowX, glowY, 8, glowX, glowY, width * 0.55);
  glow.addColorStop(0, `${level.color}1e`);
  glow.addColorStop(0.55, `${level.color}0a`);
  glow.addColorStop(1, "#10191800");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  drawHorizon(width, height);
  drawFireflies(time, level.color);
}

function drawHorizon(width, height) {
  const horizon = height * 0.88;
  const gradient = context.createLinearGradient(0, horizon - 90, 0, height);
  gradient.addColorStop(0, "#26392b00");
  gradient.addColorStop(1, "#101a17c9");

  context.beginPath();
  context.moveTo(0, horizon + 16);
  context.bezierCurveTo(width * 0.2, horizon - 42, width * 0.32, horizon + 33, width * 0.5, horizon - 5);
  context.bezierCurveTo(width * 0.73, horizon - 48, width * 0.84, horizon + 24, width, horizon - 24);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();
}

function drawFireflies(time, color) {
  for (const particle of scene.particles) {
    const rise = (particle.y - time * 0.012 * particle.drift + 1) % 1;
    const sway = Math.sin(time * particle.drift + particle.phase) * 12;
    const pulse = reducedMotion.matches ? 0.75 : 0.45 + (Math.sin(time * 1.4 + particle.phase) + 1) * 0.25;
    const x = particle.x * scene.width + sway;
    const y = rise * scene.height;

    context.globalAlpha = particle.opacity * pulse;
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, particle.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function render(timestamp) {
  drawBackground(timestamp);
  window.requestAnimationFrame(render);
}

function playTone(frequency = 540) {
  if (!soundEnabled || volume <= 0) {
    return;
  }

  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    return;
  }

  audioContext ??= new AudioContextConstructor();
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, start + 0.08);
  gain.gain.setValueAtTime(Math.max(volume * 0.055, 0.001), start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.13);
}

function selectLevel(levelId, button) {
  const level = levels[levelId];
  if (!level) {
    return;
  }

  scene.selectedLevel = levelId;
  levelNumber.textContent = level.number;
  document.querySelectorAll(".level-card").forEach((card) => {
    const selected = card === button;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
  playTone(440 + Number(level.number) * 55);
}

function startExpedition() {
  const level = levels[scene.selectedLevel];
  activeLevelName.textContent = level.name;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  playTone(660);
  document.querySelector("#return-button").focus();
}

function returnToMenu() {
  gameScreen.hidden = true;
  menuScreen.hidden = false;
  document.querySelector("#play-button").focus();
}

document.querySelectorAll(".level-card").forEach((button) => {
  button.addEventListener("click", () => selectLevel(button.dataset.level, button));
});

document.querySelector("#play-button").addEventListener("click", startExpedition);
document.querySelector("#return-button").addEventListener("click", returnToMenu);
document.querySelector("#instructions-button").addEventListener("click", () => {
  instructionsDialog.showModal();
});
document.querySelector("#dialog-close").addEventListener("click", () => {
  instructionsDialog.close();
});
document.querySelector("#dialog-play").addEventListener("click", () => {
  instructionsDialog.close();
});

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute("aria-label", soundEnabled ? "Mute sound" : "Turn sound on");
  soundLabel.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
  volumeControl.disabled = !soundEnabled;
  playTone(520);
});

volumeControl.addEventListener("input", () => {
  volume = Number(volumeControl.value) / 100;
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(render);
