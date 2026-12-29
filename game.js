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
    radius: 0.8 + Math.random() * 1.8,
    drift: 0.2 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.2 + Math.random() * 0.55,
    color: ["#92f2dc", "#a9a4ff", "#f5a888", "#c7ef93"][Math.floor(Math.random() * 4)],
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
  const background = context.createLinearGradient(0, 0, width * 0.2, height);

  background.addColorStop(0, "#111b18");
  background.addColorStop(0.36, "#172321");
  background.addColorStop(0.72, "#162322");
  background.addColorStop(1, "#0b1517");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  drawAtmosphere(width, height, time, level.color);
  drawDistantCanopy(width, height);
  drawTreeTrunks(width, height);
  drawVines(width, height, time);
  drawGlowingPlants(width, height, time);
  drawCoolingEmbers(time);
}

function drawAtmosphere(width, height, time, levelColor) {
  const glows = [
    { x: width * (0.7 + Math.sin(time * 0.12) * 0.025), y: height * 0.36, radius: width * 0.48, color: levelColor, alpha: "20" },
    { x: width * 0.18, y: height * 0.72, radius: width * 0.4, color: "#438f8a", alpha: "20" },
    { x: width * 0.88, y: height * 0.79, radius: width * 0.3, color: "#9b65c4", alpha: "15" },
  ];

  for (const bloom of glows) {
    const glow = context.createRadialGradient(bloom.x, bloom.y, 0, bloom.x, bloom.y, bloom.radius);
    glow.addColorStop(0, `${bloom.color}${bloom.alpha}`);
    glow.addColorStop(1, `${bloom.color}00`);
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
  }

  for (let layer = 0; layer < 3; layer += 1) {
    const y = height * (0.48 + layer * 0.115);
    const mist = context.createLinearGradient(0, y - 45, 0, y + 100);
    mist.addColorStop(0, "#82e3d000");
    mist.addColorStop(0.52, layer === 1 ? "#83d8c20b" : "#b2b9ee08");
    mist.addColorStop(1, "#82e3d000");
    context.fillStyle = mist;
    context.fillRect(0, y - 45, width, 145);
  }
}

function drawDistantCanopy(width, height) {
  const layers = [
    { y: 0.68, color: "#263c3c" },
    { y: 0.75, color: "#1d3331" },
    { y: 0.83, color: "#162926" },
  ];

  layers.forEach((layer, index) => {
    const base = height * layer.y;
    const offset = index * 39;
    const gradient = context.createLinearGradient(0, base - 90, 0, height);
    gradient.addColorStop(0, `${layer.color}00`);
    gradient.addColorStop(0.42, layer.color);
    gradient.addColorStop(1, "#111d1b");

    context.beginPath();
    context.moveTo(0, base + 90);
    context.bezierCurveTo(width * 0.13, base - 34 + offset, width * 0.2, base + 56, width * 0.36, base + 5);
    context.bezierCurveTo(width * 0.5, base - 70 + offset, width * 0.61, base + 44, width * 0.74, base - 2);
    context.bezierCurveTo(width * 0.84, base - 57 + offset, width * 0.93, base + 31, width, base - 14);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fillStyle = gradient;
    context.fill();
  });
}

function drawTreeTrunks(width, height) {
  drawTrunk(-width * 0.035, height * 0.76, width * 0.12, height, -1, "#102421");
  drawTrunk(width * 1.02, height * 0.7, width * 0.1, height, 1, "#102421");
  drawTrunk(width * 0.12, height * 0.83, width * 0.045, height, -1, "#17312d");
  drawTrunk(width * 0.88, height * 0.81, width * 0.055, height, 1, "#17312d");
}

function drawTrunk(x, top, trunkWidth, height, bend, color) {
  const trunkHeight = height - top;
  const trunkGradient = context.createLinearGradient(x, top, x + trunkWidth * bend, height);
  trunkGradient.addColorStop(0, "#34534b");
  trunkGradient.addColorStop(0.18, color);
  trunkGradient.addColorStop(1, "#0c1717");

  context.beginPath();
  context.moveTo(x, top);
  context.bezierCurveTo(x + trunkWidth * 0.6 * bend, top + trunkHeight * 0.12, x - trunkWidth * 0.3 * bend, top + trunkHeight * 0.55, x + trunkWidth * 0.25 * bend, height);
  context.lineTo(x + trunkWidth * 1.2 * bend, height);
  context.bezierCurveTo(x + trunkWidth * 0.65 * bend, top + trunkHeight * 0.68, x + trunkWidth * 1.4 * bend, top + trunkHeight * 0.15, x + trunkWidth * bend, top);
  context.closePath();
  context.fillStyle = trunkGradient;
  context.fill();

  context.strokeStyle = "rgb(117 199 171 / 17%)";
  context.lineWidth = Math.max(1, trunkWidth * 0.045);
  context.beginPath();
  context.moveTo(x + trunkWidth * 0.47 * bend, top + trunkHeight * 0.1);
  context.bezierCurveTo(x + trunkWidth * 0.12 * bend, top + trunkHeight * 0.42, x + trunkWidth * 0.64 * bend, top + trunkHeight * 0.73, x + trunkWidth * 0.72 * bend, height);
  context.stroke();
}

function drawVines(width, height, time) {
  const vines = [
    { x: width * 0.035, length: height * 0.55, bend: 30, color: "#8fe2ba", phase: 0.4 },
    { x: width * 0.13, length: height * 0.38, bend: 22, color: "#c890ed", phase: 1.8 },
    { x: width * 0.82, length: height * 0.42, bend: 25, color: "#e1c379", phase: 2.9 },
    { x: width * 0.965, length: height * 0.6, bend: 34, color: "#77d6d3", phase: 4.1 },
  ];

  vines.forEach((vine) => {
    const sway = Math.sin(time * 0.45 + vine.phase) * 8;
    const x = vine.x + sway;

    context.save();
    context.shadowColor = vine.color;
    context.shadowBlur = 12;
    context.strokeStyle = `${vine.color}b0`;
    context.lineWidth = 2.1;
    context.beginPath();
    context.moveTo(x, -8);
    context.bezierCurveTo(x - vine.bend, vine.length * 0.28, x + vine.bend, vine.length * 0.55, x + sway, vine.length);
    context.stroke();
    context.restore();

    for (let leafIndex = 0; leafIndex < 5; leafIndex += 1) {
      const leafY = vine.length * (0.17 + leafIndex * 0.145);
      const leafX = x + Math.sin(time * 0.45 + vine.phase) * (leafY / vine.length) * 8;
      const side = leafIndex % 2 === 0 ? 1 : -1;
      drawLeaf(leafX, leafY, 24 + (leafIndex % 2) * 8, side, vine.color, time + leafIndex);
    }
  });
}

function drawLeaf(x, y, size, side, color, time) {
  const sway = Math.sin(time * 0.7) * 0.08;
  context.save();
  context.translate(x, y);
  context.rotate(side * (0.35 + sway));
  context.shadowColor = color;
  context.shadowBlur = 13;
  context.beginPath();
  context.moveTo(0, 0);
  context.bezierCurveTo(size * 0.2, -size * 0.58, size * 0.95, -size * 0.5, size, 0);
  context.bezierCurveTo(size * 0.68, size * 0.48, size * 0.2, size * 0.44, 0, 0);
  const leafGradient = context.createLinearGradient(0, -size * 0.4, size, size * 0.3);
  leafGradient.addColorStop(0, `${color}bd`);
  leafGradient.addColorStop(1, "#17352d");
  context.fillStyle = leafGradient;
  context.fill();
  context.strokeStyle = `${color}60`;
  context.lineWidth = 0.8;
  context.stroke();
  context.beginPath();
  context.moveTo(1, 0);
  context.quadraticCurveTo(size * 0.4, size * 0.02, size * 0.88, 0);
  context.strokeStyle = `${color}ad`;
  context.stroke();
  context.restore();
}

function drawGlowingPlants(width, height, time) {
  const baseline = height * 0.91;
  const clusters = [
    { x: width * 0.045, scale: 0.82, color: "#6ce7d1", count: 5 },
    { x: width * 0.19, scale: 0.55, color: "#b69aff", count: 4 },
    { x: width * 0.73, scale: 0.48, color: "#f0a1c8", count: 4 },
    { x: width * 0.94, scale: 0.92, color: "#a6ee9b", count: 5 },
  ];

  clusters.forEach((cluster, clusterIndex) => {
    const sway = Math.sin(time * 0.55 + clusterIndex) * 4;
    for (let index = 0; index < cluster.count; index += 1) {
      const stemX = cluster.x + sway + (index - (cluster.count - 1) / 2) * 13 * cluster.scale;
      const heightScale = cluster.scale * (0.68 + ((index * 7) % 4) * 0.12);
      const tipY = baseline - height * 0.11 * heightScale;
      const tipSize = 3.2 * cluster.scale;
      const stemGradient = context.createLinearGradient(stemX, tipY, stemX, baseline);
      stemGradient.addColorStop(0, `${cluster.color}bb`);
      stemGradient.addColorStop(1, "#25443900");

      context.beginPath();
      context.moveTo(stemX, baseline + 12);
      context.quadraticCurveTo(stemX + sway, (tipY + baseline) / 2, stemX, tipY);
      context.strokeStyle = stemGradient;
      context.lineWidth = 1.5 * cluster.scale;
      context.stroke();

      const pulse = reducedMotion.matches ? 0.85 : 0.62 + (Math.sin(time * 1.25 + index + clusterIndex) + 1) * 0.18;
      const alpha = Math.round(pulse * 150).toString(16).padStart(2, "0");
      const halo = context.createRadialGradient(stemX, tipY, 0, stemX, tipY, 19 * cluster.scale);
      halo.addColorStop(0, `${cluster.color}${alpha}`);
      halo.addColorStop(1, `${cluster.color}00`);
      context.fillStyle = halo;
      context.beginPath();
      context.arc(stemX, tipY, 19 * cluster.scale, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = cluster.color;
      context.shadowColor = cluster.color;
      context.shadowBlur = 12 * cluster.scale;
      context.beginPath();
      context.arc(stemX, tipY, tipSize, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }
  });
}

function drawCoolingEmbers(time) {
  for (const particle of scene.particles) {
    const rise = (particle.y - time * 0.018 * particle.drift + 1) % 1;
    const sway = Math.sin(time * particle.drift + particle.phase) * 16;
    const pulse = reducedMotion.matches ? 0.72 : 0.4 + (Math.sin(time * 1.5 + particle.phase) + 1) * 0.3;
    const x = particle.x * scene.width + sway;
    const y = rise * scene.height;
    const radius = particle.radius * (0.75 + pulse * 0.5);
    const halo = context.createRadialGradient(x, y, 0, x, y, radius * 5);
    halo.addColorStop(0, `${particle.color}70`);
    halo.addColorStop(1, `${particle.color}00`);
    context.globalAlpha = 1;
    context.fillStyle = halo;
    context.beginPath();
    context.arc(x, y, radius * 5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = particle.opacity * pulse;
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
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
