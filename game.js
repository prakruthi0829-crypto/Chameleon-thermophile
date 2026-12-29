const canvas = document.querySelector("#scene-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The scene canvas could not be found.");
}

const context = canvas.getContext("2d");
const menuScreen = document.querySelector("#menu-screen");
const gameScreen = document.querySelector("#game-screen");
const gameEndOverlay = document.querySelector("#game-end-overlay");
const levelNumber = document.querySelector("#level-number");
const activeLevelName = document.querySelector("#active-level-name");
const gameModeLabel = document.querySelector("#game-mode-label");
const gameStatusCopy = document.querySelector("#game-status-copy");
const gameFeedback = document.querySelector("#game-feedback");
const levelProgressLabel = document.querySelector("#level-progress-label");
const levelProgressMeter = document.querySelector("#level-progress-meter");
const levelProgressFill = document.querySelector("#level-progress-fill");
const instructionsDialog = document.querySelector("#instructions-dialog");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const volumeControl = document.querySelector("#volume-control");
const playerState = document.querySelector("#player-state");
const colorShiftButton = document.querySelector("#color-shift-button");
const jumpButton = document.querySelector("#jump-button");
const pigmentName = document.querySelector("#pigment-name");
const pigmentSwatch = document.querySelector("#pigment-swatch");
const emberEnergyLabel = document.querySelector("#ember-energy");
const collectedEmberLabel = document.querySelector("#collected-embers");
const healthReadout = document.querySelector("#health-readout");
const healthStatus = document.querySelector("#health-status");
const healthMeter = document.querySelector("#health-meter");
const healthMeterFill = document.querySelector("#health-meter-fill");
const networkProgress = document.querySelector("#network-progress");
const networkStateLabel = document.querySelector("#network-state");
const doorStatus = document.querySelector("#door-status");
const doorRows = [document.querySelector("#door-row-one"), document.querySelector("#door-row-two")];
const doorNames = [document.querySelector("#door-name-one"), document.querySelector("#door-name-two")];
const doorEnergyLabels = [document.querySelector("#door-energy-one"), document.querySelector("#door-energy-two")];
const doorEnergyMeters = [document.querySelector("#door-meter-one"), document.querySelector("#door-meter-two")];
const doorEnergyMeterFills = [document.querySelector("#door-meter-fill-one"), document.querySelector("#door-meter-fill-two")];
const doorPigmentSwatches = [document.querySelector("#door-pigment-one"), document.querySelector("#door-pigment-two")];
const predatorReadout = document.querySelector("#predator-readout");
const predatorStatus = document.querySelector("#predator-status");
const predatorMeter = document.querySelector("#predator-meter");
const predatorMeterFill = document.querySelector("#predator-meter-fill");
const predatorHint = document.querySelector("#predator-hint");
const scoreReadout = document.querySelector("#score-readout");
const scoreTotal = document.querySelector("#score-total");
const stageVictory = document.querySelector("#stage-victory");
const stageGameOver = document.querySelector("#stage-game-over");
const stageScoreSummary = document.querySelector("#stage-score-summary");
const gameOverTitle = document.querySelector("#game-over-title");
const finalScore = document.querySelector("#final-score");
const scoreEmbers = document.querySelector("#score-embers");
const scoreNodes = document.querySelector("#score-nodes");
const scoreExit = document.querySelector("#score-exit");
const scoreBonus = document.querySelector("#score-bonus");
const victoryCopy = document.querySelector("#victory-copy");
const gameOverCopy = document.querySelector("#game-over-copy");
const levelLockMessage = document.querySelector("#level-lock-message");
const heatReadout = document.querySelector("#heat-readout");
const heatStatus = document.querySelector("#heat-status");
const heatMeter = document.querySelector("#heat-meter");
const heatMeterFill = document.querySelector("#heat-meter-fill");
const stageGuide = document.querySelector("#stage-guide");
const guideStep = document.querySelector("#guide-step");
const guideCount = document.querySelector("#guide-count");
const guideTitle = document.querySelector("#guide-title");
const guideCopy = document.querySelector("#guide-copy");
const tutorialAction = document.querySelector("#tutorial-action");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!context || !menuScreen || !gameScreen || !gameEndOverlay || !levelNumber || !activeLevelName
|| !gameModeLabel
  || !gameStatusCopy
|| !gameFeedback
|| !levelProgressLabel
|| !levelProgressMeter
|| !levelProgressFill
  || !(instructionsDialog instanceof HTMLDialogElement)
  || !(soundToggle instanceof HTMLButtonElement)
  || !(volumeControl instanceof HTMLInputElement)
  || !playerState
  || !(colorShiftButton instanceof HTMLButtonElement)
  || !(jumpButton instanceof HTMLButtonElement)
  || !pigmentName
  || !pigmentSwatch
  || !emberEnergyLabel
  || !collectedEmberLabel
  || !healthReadout
  || !healthStatus
  || !healthMeter
  || !healthMeterFill
  || !networkProgress
  || !networkStateLabel
  || !doorStatus
  || doorRows.some((row) => !row)
  || doorNames.some((label) => !label)
  || doorEnergyLabels.some((label) => !label)
  || doorEnergyMeters.some((meter) => !meter)
  || doorEnergyMeterFills.some((fill) => !fill)
  || doorPigmentSwatches.some((swatch) => !swatch)
  || !predatorReadout
  || !predatorStatus
  || !predatorMeter
  || !predatorMeterFill
  || !predatorHint
  || !scoreReadout
  || !scoreTotal
  || !stageVictory
  || !stageGameOver
  || !stageScoreSummary
  || !gameOverTitle
  || !finalScore
  || !scoreEmbers
  || !scoreNodes
  || !scoreExit
  || !scoreBonus
  || !victoryCopy
  || !gameOverCopy
  || !levelLockMessage
  || !heatReadout
  || !heatStatus
  || !heatMeter
  || !heatMeterFill
  || !stageGuide
  || !guideStep
  || !guideCount
  || !guideTitle
  || !guideCopy
  || !(tutorialAction instanceof HTMLButtonElement)) {
  throw new Error("The game menu could not be initialized.");
}

const levels = {
  canopy: { number: "01", name: "Verdant Canopy", color: "#9bc66e" },
  ember: { number: "02", name: "Emberstone Ridge", color: "#d98a54" },
  vent: { number: "03", name: "Thermal Vents", color: "#65b6a5" },
};

const levelOrder = ["canopy", "ember", "vent"];
const completedLevels = new Set();
const progressionStoragePrefix = "chameleon-thermophile-complete-";
let progressionStorageAvailable = true;
for (const levelId of levelOrder) {
  try {
    if (window.localStorage.getItem(`${progressionStoragePrefix}${levelId}`) === "true") {
      completedLevels.add(levelId);
    }
  } catch (error) {
    if (progressionStorageAvailable) {
      console.warn("Level progression could not be loaded from browser storage; unlocks will last only for this session.", error);
    }
    progressionStorageAvailable = false;
  }
}

function isLevelUnlocked(levelId) {
  const index = levelOrder.indexOf(levelId);
  return index >= 0 && levelOrder.slice(0, index).every((priorLevelId) => completedLevels.has(priorLevelId));
}

const pigments = [
  { name: "Verdant", hue: 118, color: "#a6ee9b" },
  { name: "Ember", hue: 25, color: "#f5a888" },
  { name: "Glacial", hue: 174, color: "#6ce7d1" },
  { name: "Orchid", hue: 270, color: "#c890ed" },
];

const tutorialSteps = [
  {
    title: "Move Sol",
    copy: "Use A/D or ←/→, or hold the on-screen arrows. Walk along the forest floor.",
  },
  {
    title: "Jump and land",
    copy: "Press Space or ↑, or tap Jump. Land on a glowing vine platform to continue.",
  },
  {
    title: "Match a pigment",
    copy: "Press C or SHIFT PIGMENT until Sol turns Glacial. The network nodes require this pigment.",
  },
  {
    title: "Collect embers",
    copy: "While grounded, walk into a glowing ember to collect a charge. Watch the energy counter.",
  },
  {
    title: "Activate the thermophile",
    copy: "With Glacial selected and a charge, stand by each glowing node. Each node uses one charge.",
  },
  {
    title: "Open the auxiliary exit",
    copy: "Power both nodes to open the gate. Wait for its animation, then walk right to the exit.",
  },
];

function createTutorialState(active) {
  return {
    active,
    step: 0,
    stepStartedAt: performance.now(),
    moved: false,
    jumped: false,
    pigmentChanged: false,
    emberCollected: false,
    networkActivated: false,
    completed: false,
  };
}

function advanceTutorialStep(tutorial) {
  tutorial.step += 1;
  tutorial.stepStartedAt = performance.now();
  tutorial.moved = false;
  tutorial.jumped = false;
  tutorial.pigmentChanged = false;
  tutorial.emberCollected = false;
  tutorial.networkActivated = false;
  if (tutorial.step >= tutorialSteps.length) {
    tutorial.active = false;
    tutorial.completed = true;
  }
}

const predatorMessages = {
  hidden: "The eyes are scanning the canopy. Glacial pigment is safest nearby.",
  camouflaged: "Glacial pigment blends into the canopy and calms the eyes.",
  watching: "The eyes are watching. Shift to Glacial or move farther away.",
  alert: "Detection is rising. Glacial camouflage or distance will calm the eyes.",
  spotted: "Spotted! Level 1 is forgiving, but repeated catches cost health. Shift to Glacial or move away.",
  settling: "The eyes are losing track of Sol.",
};

const advancedPredatorMessages = {
  hidden: "Eyes sweep the lanes. Watch the scan cone and keep Glacial ready.",
  camouflaged: "Glacial hides stillness, but movement can still reveal Sol.",
  watching: "The eyes are tracking. Stop in Glacial or move clear of the scan cone.",
  alert: "DANGER: detection is almost full. Stop moving in Glacial or escape the scan.",
  spotted: "CAUGHT! Knockback; a carried ember is lost. Get clear and let detection cool.",
  settling: "Out of sight. Detection is draining; stay still in Glacial to recover faster.",
};

const stageScoreAwards = {
  ember: 100,
  node: 250,
  exit: 500,
  spareEnergy: 50,
};

const scene = {
  width: 0,
  height: 0,
  playing: false,
  selectedLevel: "canopy",
  guidedStage: false,
  stageComplete: false,
  stageFailed: false,
  feedbackUntil: 0,
  score: {
    total: 0,
    embers: 0,
    nodes: 0,
    exit: 0,
    bonus: 0,
  },
  predator: {
    enabled: false,
    position: 0.76,
    camouflagePigmentIndex: 2,
    detection: 0,
    state: "hidden",
    lastUpdate: 0,
  },
  tutorial: createTutorialState(false),
  nodes: [],
  embers: [],
  doors: [],
  platforms: [],
  extraVineLinks: [],
  networkState: "dormant",
  effectParticles: [],
  effectLastUpdate: 0,
  particles: Array.from({ length: 58 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.8 + Math.random() * 1.8,
    drift: 0.2 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.2 + Math.random() * 0.55,
    color: ["#92f2dc", "#a9a4ff", "#f5a888", "#c7ef93"][Math.floor(Math.random() * 4)],
  })),
  player: {
    x: 0,
    y: 0,
    velocityY: 0,
    grounded: true,
    platformIndex: null,
    facing: 1,
    hue: pigments[0].hue,
    pigmentIndex: 0,
    emberEnergy: 0,
    health: 100,
    healthCooldownUntil: 0,
    heat: 0,
    heatLastUpdate: 0,
    heatCooldownUntil: 0,
    heatMessageUntil: 0,
    walkCycle: 0,
    lastUpdate: 0,
    nextFootstepAt: 0,
    state: "idle",
  },
};

const pressedKeys = new Set();
const touchDirections = new Set();
let audioContext;
let sfxMasterGain;
let musicMasterGain;
let audioResumePending = false;
let jungleMusicTimer = null;
let jungleMusicStep = 0;
const jungleMusicNodes = [];
let soundEnabled = true;
let volume = Number(volumeControl.value) / 100;
let animationFrameId = null;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 680 ? 1.5 : 2);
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
  if (scene.selectedLevel === "ember") {
    drawEmberRidgeEnvironment(width, height, time);
  }
  drawTreeTrunks(width, height);
  drawVines(width, height, time);
  drawGlowingPlants(width, height, time);
  drawCoolingEmbers(time);
}

function drawEmberRidgeEnvironment(width, height, time) {
  const ridge = context.createLinearGradient(0, height * 0.42, 0, height * 0.82);
  ridge.addColorStop(0, "#66443f");
  ridge.addColorStop(0.55, "#382c2b");
  ridge.addColorStop(1, "#1a211e");
  context.save();
  context.globalAlpha = 0.8;
  context.fillStyle = ridge;
  context.beginPath();
  context.moveTo(0, height * 0.69);
  context.lineTo(width * 0.1, height * 0.55);
  context.lineTo(width * 0.19, height * 0.66);
  context.lineTo(width * 0.32, height * 0.46);
  context.lineTo(width * 0.43, height * 0.65);
  context.lineTo(width * 0.56, height * 0.49);
  context.lineTo(width * 0.68, height * 0.67);
  context.lineTo(width * 0.8, height * 0.51);
  context.lineTo(width * 0.9, height * 0.66);
  context.lineTo(width, height * 0.53);
  context.lineTo(width, height * 0.82);
  context.lineTo(0, height * 0.82);
  context.closePath();
  context.fill();

  context.globalAlpha = 0.22;
  context.strokeStyle = "#ff9568";
  context.lineWidth = 2;
  for (const position of [0.12, 0.3, 0.54, 0.76, 0.91]) {
    const glow = 0.55 + (Math.sin(time * 1.3 + position * 8) + 1) * 0.18;
    context.globalAlpha = glow * 0.24;
    context.beginPath();
    context.moveTo(width * position, height * 0.8);
    context.lineTo(width * (position + 0.014), height * 0.75);
    context.lineTo(width * (position - 0.008), height * 0.7);
    context.lineTo(width * (position + 0.009), height * 0.65);
    context.stroke();
  }
  context.restore();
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

function updatePlayer(timestamp) {
  const player = scene.player;
  const deltaTime = player.lastUpdate
    ? Math.min((timestamp - player.lastUpdate) / 1000, 0.033)
    : 0;
  const direction = Number(pressedKeys.has("arrowright") || pressedKeys.has("d") || touchDirections.has(1))
    - Number(pressedKeys.has("arrowleft") || pressedKeys.has("a") || touchDirections.has(-1));
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const time = timestamp / 1000;

  player.lastUpdate = timestamp;
  const previousX = player.x;
  const nextX = player.x + direction * 235 * deltaTime;
  let nextY = player.y;

  if (!player.grounded) {
    nextY += player.velocityY * deltaTime;
    player.velocityY += 1320 * deltaTime;
  }

  updateCrumblingPlatforms(timestamp);
  resolvePlayerCollisions(player, nextX, nextY, scale, timestamp);
  if (direction !== 0) {
    player.facing = direction;
  }

  if (!player.grounded) {
    setPlayerState("jumping");
  } else if (direction !== 0 && player.x !== previousX) {
    player.walkCycle += deltaTime * 11;
    if (timestamp >= player.nextFootstepAt) {
      playFootstepSound(player.platformIndex);
      player.nextFootstepAt = timestamp + 310;
    }
    if (scene.guidedStage && scene.tutorial.active && scene.tutorial.step === 0) {
      scene.tutorial.moved = true;
    }
    setPlayerState("walking");
  } else {
    setPlayerState("idle");
  }

  const targetHue = pigments[player.pigmentIndex].hue;
  const hueDifference = ((targetHue - player.hue + 540) % 360) - 180;
  player.hue = (player.hue + hueDifference * Math.min(deltaTime * 5, 1) + 360) % 360;
}

function resolvePlayerCollisions(player, nextX, nextY, scale, timestamp) {
  const horizontalInset = 135 * scale;
  player.x = Math.max(horizontalInset, Math.min(scene.width - horizontalInset, nextX));
  const previousY = player.y;

  if (player.grounded && player.platformIndex !== null) {
    const standingPlatform = scene.platforms[player.platformIndex];
    if (standingPlatform
      && !standingPlatform.collapsed
      && overlapsPlatform(player.x, standingPlatform, scale)) {
      if (standingPlatform.unstable && standingPlatform.collapseAt === null) {
        standingPlatform.collapseAt = timestamp + 2000;
      }
      player.y = getPlatformBounds(standingPlatform).top - scene.height * 0.78;
      return;
    }
    player.grounded = false;
    player.platformIndex = null;
  } else if (player.grounded) {
    player.y = 0;
    return;
  }

  if (player.velocityY >= 0) {
    for (let index = 0; index < scene.platforms.length; index += 1) {
      const platform = scene.platforms[index];
      if (platform.collapsed) {
        continue;
      }
      const platformOffset = getPlatformBounds(platform).top - scene.height * 0.78;
      if (previousY <= platformOffset
        && nextY >= platformOffset
        && overlapsPlatform(player.x, platform, scale)) {
        player.y = platformOffset;
        player.velocityY = 0;
        player.grounded = true;
        player.platformIndex = index;
        if (platform.unstable && platform.collapseAt === null) {
          platform.collapseAt = timestamp + 2000;
        }
        return;
      }
    }
  }

  if (nextY >= 0 && player.velocityY >= 0) {
    player.y = 0;
    player.velocityY = 0;
    player.grounded = true;
    player.platformIndex = null;
    return;
  }

  player.y = nextY;
  player.grounded = false;
  player.platformIndex = null;
}

function updateCrumblingPlatforms(timestamp) {
  for (const platform of scene.platforms) {
    if (platform.unstable && !platform.collapsed
      && platform.collapseAt !== null && timestamp >= platform.collapseAt) {
      platform.collapsed = true;
    }
  }
}

function updateThermalHazards(timestamp) {
  if (scene.selectedLevel !== "ember" || scene.stageFailed) {
    return;
  }

  const player = scene.player;
  const deltaTime = Math.min(Math.max((timestamp - player.heatLastUpdate) / 1000, 0), 0.05);
  player.heatLastUpdate = timestamp;
  const platform = player.platformIndex === null ? null : scene.platforms[player.platformIndex];
  const exposed = platform && platform.hazard === "heat" && player.pigmentIndex !== 2;

  if (exposed && timestamp >= player.heatCooldownUntil) {
    player.heat = Math.min(100, player.heat + deltaTime * 42);
  } else {
    player.heat = Math.max(0, player.heat - deltaTime * (player.pigmentIndex === 2 ? 40 : 24));
  }

  if (player.heat >= 100 && timestamp >= player.heatCooldownUntil) {
    player.emberEnergy = Math.max(0, player.emberEnergy - 1);
    updateEmberReadout();
    damagePlayer(25, timestamp, "Thermal flare! Sol takes 25 damage and may lose an ember.", playHeatWarningSound);
    player.grounded = false;
    player.platformIndex = null;
    player.velocityY = -360;
    player.heat = 42;
    player.heatCooldownUntil = timestamp + 1400;
    player.heatMessageUntil = timestamp + 900;
    setPlayerState(scene.stageFailed ? "hurt" : "jumping");
  }

  const state = timestamp < player.heatMessageUntil
    ? "overheated"
    : player.heat >= 70 ? "danger" : player.heat > 0 ? "warm" : "cool";
  const label = state === "overheated"
    ? "OVERHEAT"
    : state === "danger" ? "HOT" : state === "warm" ? "WARM" : "COOL";
  if (heatStatus.dataset.state !== state) {
    heatStatus.dataset.state = state;
    heatStatus.textContent = label;
  }

  const roundedHeat = Math.round(player.heat);
  heatMeterFill.style.width = `${roundedHeat}%`;
  if (heatMeter.getAttribute("aria-valuenow") !== String(roundedHeat)) {
    heatMeter.setAttribute("aria-valuenow", String(roundedHeat));
  }
}

function overlapsPlatform(playerX, platform, scale) {
  const bounds = getPlatformBounds(platform);
  return Math.abs(playerX - bounds.centerX) <= bounds.width / 2 + 12 * scale;
}

function setPlayerState(state) {
  if (scene.player.state === state) {
    return;
  }
  scene.player.state = state;
  playerState.textContent = state.toUpperCase();
}

function jumpPlayer() {
  const player = scene.player;
  if (!scene.playing || scene.stageComplete || scene.stageFailed || !player.grounded) {
    return;
  }
  const supportY = player.platformIndex === null
    ? scene.height * 0.78
    : getPlatformBounds(scene.platforms[player.platformIndex]).top;
  spawnParticleBurst(player.x, supportY - 2, "#d7ed9f", 7, 62);
  player.grounded = false;
  player.platformIndex = null;
  player.velocityY = -495;
  if (scene.guidedStage && scene.tutorial.active && scene.tutorial.step === 1) {
    scene.tutorial.jumped = true;
  }
  setPlayerState("jumping");
  playJumpSound();
}

function shiftPlayerColor() {
  if (!scene.playing || scene.stageComplete || scene.stageFailed) {
    return;
  }
  scene.player.pigmentIndex = (scene.player.pigmentIndex + 1) % pigments.length;
  if (scene.guidedStage && scene.tutorial.active && scene.tutorial.step === 2) {
    scene.tutorial.pigmentChanged = true;
  }
  updatePigmentReadout();
  playTone(460 + scene.player.pigmentIndex * 90);
}

function updatePigmentReadout() {
  const pigment = pigments[scene.player.pigmentIndex];
  pigmentName.textContent = pigment.name;
  pigmentSwatch.style.backgroundColor = pigment.color;
  pigmentSwatch.style.boxShadow = `0 0 12px ${pigment.color}`;
}

function setupThermophileNetwork() {
  scene.guidedStage = scene.selectedLevel === "canopy";
  scene.stageComplete = false;
  scene.stageFailed = false;
  scene.feedbackUntil = 0;
  scene.effectParticles = [];
  scene.effectLastUpdate = 0;
  gameFeedback.hidden = true;
  scene.score = { total: 0, embers: 0, nodes: 0, exit: 0, bonus: 0 };
  scoreReadout.hidden = false;
  stageVictory.hidden = true;
  stageGameOver.hidden = true;
  stageScoreSummary.hidden = true;
  gameEndOverlay.hidden = true;
  updateScoreReadout();
  const advancedPredator = scene.selectedLevel === "ember" || scene.selectedLevel === "vent";
  const predatorTuning = scene.selectedLevel === "vent"
    ? {
      patrolSpeed: 0.25,
      detectionRate: 38,
      camouflageMovementRate: 16,
      camouflageRecoveryRate: 14,
      alertThreshold: 30,
      spottedThreshold: 72,
    }
    : {
      patrolSpeed: 0.18,
      detectionRate: 32,
      camouflageMovementRate: 12,
      camouflageRecoveryRate: 18,
      alertThreshold: 34,
      spottedThreshold: 76,
    };
  scene.predator = {
    enabled: scene.guidedStage || advancedPredator,
    advanced: advancedPredator,
    position: 0.76,
    patrolMin: 0.18,
    patrolMax: 0.82,
    patrolDirection: -1,
    ...predatorTuning,
    camouflagePigmentIndex: 2,
    detection: 0,
    state: "hidden",
    lastUpdate: performance.now(),
    spottedUntil: 0,
    penaltyReadyAt: 0,
  };
  predatorReadout.hidden = !scene.predator.enabled;
  predatorReadout.dataset.difficulty = advancedPredator ? "advanced" : "gentle";
  predatorReadout.dataset.state = "hidden";
  predatorStatus.textContent = "HIDDEN";
  predatorStatus.dataset.state = "hidden";
  predatorMeterFill.style.width = "0%";
  predatorMeter.setAttribute("aria-valuenow", "0");
  predatorHint.textContent = advancedPredator
    ? advancedPredatorMessages.hidden
    : predatorMessages.hidden;
  heatReadout.hidden = scene.selectedLevel !== "ember";
  heatStatus.dataset.state = "cool";
  heatStatus.textContent = "COOL";
  heatMeterFill.style.width = "0%";
  heatMeter.setAttribute("aria-valuenow", "0");
  scene.player.heat = 0;
  scene.player.heatLastUpdate = performance.now();
  scene.player.heatCooldownUntil = 0;
  scene.player.heatMessageUntil = 0;
  scene.player.health = 100;
  scene.player.healthCooldownUntil = 0;
  updateHealthReadout();
  scene.tutorial = createTutorialState(scene.guidedStage);
  const platformWidth = scene.width < 360 ? 100 : 155;
  const stageTwoExitPlatformWidth = scene.width < 300 ? 40 : scene.width < 520 ? 60 : 150;
  scene.platforms = scene.guidedStage
    ? [
      { position: 0.1, width: platformWidth, rise: 60, color: "#6ce7d1" },
      { position: 0.36, width: platformWidth, rise: 100, color: "#c890ed" },
      { position: 0.62, width: platformWidth, rise: 60, color: "#a6ee9b" },
    ]
    : scene.selectedLevel === "ember"
      ? [
        { position: 0.14, width: 150, rise: 30, lane: "lower", color: "#6ce7d1" },
        { position: 0.26, width: 126, rise: 82, lane: "upper", hazard: "heat", color: "#f5a888" },
        { position: 0.38, width: 150, rise: 38, lane: "lower", unstable: true, color: "#a6ee9b" },
        { position: 0.5, width: 126, rise: 92, lane: "upper", hazard: "heat", color: "#f5a888" },
        { position: 0.62, width: 150, rise: 42, lane: "lower", unstable: true, color: "#c890ed" },
        { position: 0.74, width: 126, rise: 82, lane: "upper", hazard: "heat", color: "#f5a888" },
        { position: 0.8, width: stageTwoExitPlatformWidth, rise: 35, lane: "lower", color: "#6ce7d1" },
      ]
      : [];
  scene.platforms.forEach((platform) => {
    platform.collapseAt = null;
    platform.collapsed = false;
  });
  scene.extraVineLinks = scene.selectedLevel === "ember"
    ? [[0, 2], [1, 2], [1, 3]]
    : [];

  const doorConfigs = scene.guidedStage
    ? [
      { name: "Auxiliary Exit", position: 0.98, nodeIndices: [0, 1], pigmentIndex: 2, energyRequired: 2 },
    ]
    : [
      { name: "West Gate", position: 0, nodeIndices: [0, 1], pigmentIndex: 2, energyRequired: 2 },
      { name: "East Gate", position: 1, nodeIndices: [2, 3], pigmentIndex: 1, energyRequired: 2 },
    ];
  scene.doors = doorConfigs.map((door) => ({
    ...door,
    energy: 0,
    state: "sealed",
    progress: 0,
    activationTime: 0,
  }));

  const nodeConfigs = scene.guidedStage
    ? [
      { position: 0.36, platformIndex: 1, doorIndex: 0 },
      { position: 0.62, platformIndex: 2, doorIndex: 0 },
    ]
    : scene.selectedLevel === "ember"
    ? [
      { position: 0.26, platformIndex: 1, doorIndex: 0 },
      { position: 0.5, platformIndex: 3, doorIndex: 0 },
      { position: 0.74, platformIndex: 5, doorIndex: 1 },
      { position: 0.8, platformIndex: 6, doorIndex: 1 },
    ]
    : [
      { position: 0.1, doorIndex: 0 },
      { position: 0.36, doorIndex: 0 },
      { position: 0.63, doorIndex: 1 },
      { position: 0.9, doorIndex: 1 },
    ];
  scene.nodes = nodeConfigs.map((node) => ({
    ...node,
    pigmentIndex: scene.doors[node.doorIndex].pigmentIndex,
    linked: false,
    state: "dormant",
  }));

  stageGuide.hidden = !scene.guidedStage;
  doorStatus.textContent = `0 / ${scene.doors.length} SEALED`;
  doorStatus.dataset.state = "sealed";
  scene.networkState = "dormant";
  networkProgress.textContent = `0 / ${scene.nodes.length} LINKED`;
  networkStateLabel.textContent = "DORMANT";
  networkStateLabel.dataset.state = "dormant";
  scene.player.emberEnergy = 0;
  setupEmberSources(scene.guidedStage, scene.selectedLevel === "ember");
  updateEmberReadout();
  updateCollectedEmberReadout();
  updateDoorEnergyReadout();
  updateLevelProgressReadout();
  updateGuidedObjective();
}

function setupEmberSources(guidedStage, emberStage) {
  const sources = guidedStage
    ? [
      { position: 0.18 },
      { position: 0.1, platformIndex: 0 },
      { position: 0.36, platformIndex: 1 },
      { position: 0.62, platformIndex: 2 },
    ]
    : emberStage
      ? [
        { position: 0.1 },
        { position: 0.32 },
        { position: 0.56 },
        { position: 0.14, platformIndex: 0 },
        { position: 0.26, platformIndex: 1 },
        { position: 0.5, platformIndex: 3 },
        { position: 0.74, platformIndex: 5 },
        { position: 0.8, platformIndex: 6 },
      ]
      : [0.18, 0.31, 0.45, 0.59, 0.74, 0.82].map((position) => ({ position }));
  scene.embers = sources.map((source, index) => ({
    ...source,
    phase: index * 1.4,
    collected: false,
  }));
}

function getSceneX(position) {
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const inset = 135 * scale;
  return inset + (scene.width - inset * 2) * position;
}

function getPlatformBounds(platform) {
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  return {
    centerX: getSceneX(platform.position),
    width: platform.width * scale,
    top: scene.height * 0.78 - platform.rise * scale,
  };
}

function getNetworkAnchorY(node) {
  if (node.platformIndex === undefined) {
    return scene.height * 0.78;
  }
  return getPlatformBounds(scene.platforms[node.platformIndex]).top;
}

function getNetworkNodeY(node) {
  return getNetworkAnchorY(node) - 47;
}

function getEmberY(ember, time) {
  const supportY = ember.platformIndex === undefined
    ? scene.height * 0.78
    : getPlatformBounds(scene.platforms[ember.platformIndex]).top;
  return supportY - 30 + Math.sin(time * 2 + ember.phase) * 4;
}

function drawPlatforms(timestamp) {
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  for (const platform of scene.platforms) {
    if (platform.collapsed) {
      continue;
    }
    const bounds = getPlatformBounds(platform);
    const height = 14 * scale;
    const left = bounds.centerX - bounds.width / 2;
    const right = bounds.centerX + bounds.width / 2;
    const bottom = bounds.top + height;
    const heated = platform.hazard === "heat";
    const fill = context.createLinearGradient(left, bounds.top, right, bottom);
    fill.addColorStop(0, heated ? "#75483a" : "#29463c");
    fill.addColorStop(1, heated ? "#291c1a" : "#142923");

    context.save();
    const crumbleActive = platform.unstable && platform.collapseAt !== null;
    const timeLeft = crumbleActive ? Math.max(0, platform.collapseAt - timestamp) : 2000;
    const crumbleProgress = crumbleActive ? 1 - timeLeft / 2000 : 0;
    const shakeStrength = crumbleActive && timeLeft < 650
      ? (1 - timeLeft / 650) * 2.5 * scale
      : 0;
    const shake = reducedMotion.matches
      ? 0
      : Math.sin(timestamp * (timeLeft < 650 ? 0.09 : 0.025)) * shakeStrength;
    context.translate(shake, 0);
    context.shadowColor = heated ? "#ff754d70" : `${platform.color}55`;
    context.shadowBlur = heated ? 16 : 12;
    context.beginPath();
    context.moveTo(left + 8 * scale, bounds.top);
    context.lineTo(right - 8 * scale, bounds.top);
    context.quadraticCurveTo(right, bounds.top, right, bounds.top + 8 * scale);
    context.lineTo(right - 4 * scale, bottom);
    context.lineTo(left + 4 * scale, bottom);
    context.lineTo(left, bounds.top + 8 * scale);
    context.quadraticCurveTo(left, bounds.top, left + 8 * scale, bounds.top);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = heated ? "#ff9b6bb0" : `${platform.color}b0`;
    context.lineWidth = 1.4 * scale;
    context.stroke();
    context.beginPath();
    context.moveTo(left + 10 * scale, bounds.top + 2 * scale);
    context.lineTo(right - 10 * scale, bounds.top + 2 * scale);
    context.strokeStyle = heated ? "#ffb36b" : `${platform.color}80`;
    context.lineWidth = (heated ? 2.8 : 2) * scale;
    context.stroke();
    if (heated) {
      context.strokeStyle = "#ff805b99";
      context.lineWidth = 1.2 * scale;
      context.beginPath();
      context.moveTo(left + bounds.width * 0.28, bounds.top + 4 * scale);
      context.lineTo(left + bounds.width * 0.34, bounds.top + 8 * scale);
      context.lineTo(left + bounds.width * 0.31, bottom - 2 * scale);
      context.moveTo(left + bounds.width * 0.7, bounds.top + 4 * scale);
      context.lineTo(left + bounds.width * 0.65, bounds.top + 7 * scale);
      context.lineTo(left + bounds.width * 0.69, bottom - 2 * scale);
      context.stroke();
    }
    if (platform.unstable) {
      const pulse = reducedMotion.matches ? 0.5 : (Math.sin(timestamp * (crumbleActive ? 0.018 + crumbleProgress * 0.035 : 0.004)) + 1) * 0.5;
      context.globalAlpha = 0.45 + pulse * 0.45;
      context.strokeStyle = crumbleActive ? "#ffd078" : "#b9d98e";
      context.lineWidth = (1 + crumbleProgress * 1.2) * scale;
      context.beginPath();
      context.moveTo(bounds.centerX - 10 * scale, bounds.top + 2 * scale);
      context.lineTo(bounds.centerX - 3 * scale, bounds.top + 6 * scale);
      context.lineTo(bounds.centerX - 7 * scale, bottom - 2 * scale);
      context.moveTo(bounds.centerX + 13 * scale, bounds.top + 2 * scale);
      context.lineTo(bounds.centerX + 5 * scale, bounds.top + 7 * scale);
      context.lineTo(bounds.centerX + 9 * scale, bottom - 2 * scale);
      context.stroke();
      context.globalAlpha = 1;
    }
    context.restore();
  }
}

function drawPredatorEyes(timestamp) {
  const predator = scene.predator;
  if (!predator.enabled) {
    return;
  }

  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const time = reducedMotion.matches ? 0 : timestamp / 1000;
  const x = getSceneX(predator.position);
  const y = scene.height * 0.35 + Math.sin(time * 0.45) * 2 * scale;
  const worldSpan = scene.width - 270 * scale;
  const playerGaze = Math.max(-1, Math.min(1, (scene.player.x - x) / (worldSpan * 0.22)));
  const tracking = predator.state === "watching" || predator.state === "alert" || predator.state === "spotted";
  const gaze = tracking ? playerGaze : Math.sin(time * 0.7) * 0.4;
  const blinkWave = (Math.sin(time * 0.55 + 0.8) + 1) / 2;
  const blink = !reducedMotion.matches && blinkWave > 0.985 ? (blinkWave - 0.985) / 0.015 : 0;
  const eyeColor = predator.state === "alert" || predator.state === "spotted"
    ? "#ff8c70"
    : predator.state === "watching"
      ? "#f5cf7a"
      : pigments[predator.camouflagePigmentIndex].color;
  const eyeHeight = 8 * scale * (1 - blink * 0.9);

  context.save();
  if (predator.advanced) {
    const scanWidth = worldSpan * 0.22;
    const dangerous = predator.state === "alert" || predator.state === "spotted";
    context.fillStyle = dangerous ? "rgba(255, 112, 88, 0.13)" : "rgba(245, 207, 122, 0.07)";
    context.strokeStyle = dangerous ? "rgba(255, 140, 112, 0.48)" : "rgba(245, 207, 122, 0.3)";
    context.lineWidth = 1.2 * scale;
    context.beginPath();
    context.moveTo(x, y + 12 * scale);
    context.lineTo(x - scanWidth, scene.height * 0.78);
    context.lineTo(x + scanWidth, scene.height * 0.78);
    context.closePath();
    context.fill();
    context.stroke();

    if (dangerous) {
      const playerY = scene.height * 0.78 + scene.player.y - 34 * scale;
      const pulse = reducedMotion.matches ? 1 : 0.75 + (Math.sin(timestamp * 0.025) + 1) * 0.12;
      context.globalAlpha = pulse;
      context.strokeStyle = eyeColor;
      context.lineWidth = 2 * scale;
      context.beginPath();
      context.arc(scene.player.x, playerY, 25 * scale, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
  }

  context.fillStyle = "#10251e";
  context.shadowColor = `${eyeColor}80`;
  context.shadowBlur = predator.state === "hidden" ? 6 : 14;
  context.beginPath();
  context.ellipse(x, y, 34 * scale, 19 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  context.strokeStyle = "#365848";
  context.lineWidth = 3 * scale;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x - 31 * scale, y + 9 * scale);
  context.quadraticCurveTo(x - 42 * scale, y - 10 * scale, x - 49 * scale, y - 13 * scale);
  context.moveTo(x + 31 * scale, y + 9 * scale);
  context.quadraticCurveTo(x + 42 * scale, y - 10 * scale, x + 49 * scale, y - 13 * scale);
  context.stroke();

  for (const side of [-1, 1]) {
    const eyeX = x + side * 12 * scale;
    context.fillStyle = "#17271f";
    context.beginPath();
    context.ellipse(eyeX, y, 9 * scale, 8.5 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.beginPath();
    context.ellipse(eyeX, y, 7 * scale, eyeHeight, 0, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = "#e3e7d0";
    context.beginPath();
    context.ellipse(eyeX, y, 6.5 * scale, 7 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = eyeColor;
    context.beginPath();
    context.arc(eyeX + gaze * 3 * scale, y, 4 * scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#101713";
    context.beginPath();
    context.arc(eyeX + gaze * 3 * scale, y, 1.8 * scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fffbe5";
    context.beginPath();
    context.arc(eyeX + gaze * 3 * scale - 1.2 * scale, y - 1.5 * scale, 1 * scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  if (predator.state === "watching" || predator.state === "alert" || predator.state === "spotted") {
    context.fillStyle = eyeColor;
    context.font = `700 ${12 * scale}px sans-serif`;
    context.textAlign = "center";
    context.fillText(predator.state === "watching" && !predator.advanced ? "?" : "!", x, y - 24 * scale);
  }
  context.restore();
}

function getNetworkNodeX(node) {
  return getSceneX(node.position);
}

function updateEmberReadout() {
  emberEnergyLabel.textContent = String(scene.player.emberEnergy);
}

function updateCollectedEmberReadout() {
  const collected = scene.embers.filter((ember) => ember.collected).length;
  collectedEmberLabel.textContent = `${collected} / ${scene.embers.length}`;
}

function updateHealthReadout() {
  const health = Math.round(scene.player.health);
  const state = health <= 30 ? "critical" : health <= 60 ? "warning" : "healthy";
  healthReadout.dataset.state = state;
  healthStatus.textContent = `${health}%`;
  healthMeterFill.style.width = `${health}%`;
  if (healthMeter.getAttribute("aria-valuenow") !== String(health)) {
    healthMeter.setAttribute("aria-valuenow", String(health));
  }
}

function updateLevelProgressReadout() {
  const linkedNodes = scene.nodes.filter((node) => node.linked).length;
  const openDoors = scene.doors.filter((door) => door.state === "open").length;
  const total = scene.nodes.length + scene.doors.length + 1;
  const progress = linkedNodes + openDoors + Number(scene.stageComplete);
  const boundedProgress = Math.min(progress, total);
  const label = `${boundedProgress} / ${total}`;
  const width = `${total > 0 ? (boundedProgress / total) * 100 : 0}%`;
  if (levelProgressLabel.textContent !== label) {
    levelProgressLabel.textContent = label;
  }
  if (levelProgressFill.style.width !== width) {
    levelProgressFill.style.width = width;
  }
  if (levelProgressMeter.getAttribute("aria-valuemax") !== String(total)) {
    levelProgressMeter.setAttribute("aria-valuemax", String(total));
  }
  if (levelProgressMeter.getAttribute("aria-valuenow") !== String(boundedProgress)) {
    levelProgressMeter.setAttribute("aria-valuenow", String(boundedProgress));
  }
}

function showGameFeedback(message, kind, timestamp, duration = 1200) {
  gameFeedback.textContent = message;
  gameFeedback.dataset.kind = kind;
  gameFeedback.hidden = false;
  scene.feedbackUntil = timestamp + duration;
}

function damagePlayer(amount, timestamp, message, sound) {
  const player = scene.player;
  if (scene.stageFailed || timestamp < player.healthCooldownUntil) {
    return;
  }

  player.health = Math.max(0, player.health - amount);
  player.healthCooldownUntil = timestamp + 450;
  updateHealthReadout();
  showGameFeedback(message, "damage", timestamp);
  spawnParticleBurst(player.x, scene.height * 0.78 + player.y - 28, "#ff8c70", 9, 90);
  sound();

  if (player.health === 0) {
    scene.stageFailed = true;
    const failedLevel = levels[scene.selectedLevel];
    gameOverTitle.textContent = `LEVEL ${failedLevel.number} · GAME OVER`;
    gameOverCopy.textContent = `Sol ran out of health in ${failedLevel.name}. Retry now or return to habitat selection.`;
    gameStatusCopy.textContent = "Sol is exhausted. Choose retry to restart this habitat instantly.";
    finalScore.textContent = String(scene.score.total);
    stageScoreSummary.hidden = false;
    stageGameOver.hidden = false;
    gameEndOverlay.hidden = false;
    gameFeedback.hidden = true;
    scene.feedbackUntil = 0;
    tutorialAction.hidden = true;
    setPlayerState("hurt");
    document.querySelector("#game-over-retry-button").focus();
  }
}

function updateGameFeedback(timestamp) {
  if (!scene.stageFailed && scene.feedbackUntil > 0 && timestamp >= scene.feedbackUntil) {
    gameFeedback.hidden = true;
    scene.feedbackUntil = 0;
  }
}

function updateScoreReadout() {
  scoreTotal.textContent = String(scene.score.total);
  scoreEmbers.textContent = String(scene.score.embers);
  scoreNodes.textContent = String(scene.score.nodes);
  scoreExit.textContent = String(scene.score.exit);
  scoreBonus.textContent = String(scene.score.bonus);
}

function awardStageScore(category, points) {
  if (points <= 0) {
    return;
  }
  scene.score[category] += points;
  scene.score.total += points;
  updateScoreReadout();
}

function updateDoorEnergyReadout() {
  scene.doors.forEach((door, index) => {
    const pigment = pigments[door.pigmentIndex];
    const energy = Math.min(door.energy, door.energyRequired);
    const progress = door.energyRequired > 0 ? (energy / door.energyRequired) * 100 : 0;
    doorRows[index].hidden = false;
    doorNames[index].textContent = `${door.name.toUpperCase()} · ${pigment.name.toUpperCase()}`;
    doorEnergyLabels[index].textContent = `${energy} / ${door.energyRequired}`;
    doorPigmentSwatches[index].style.backgroundColor = pigment.color;
    doorPigmentSwatches[index].style.boxShadow = `0 0 8px ${pigment.color}`;
    doorEnergyMeters[index].setAttribute("aria-label", `${door.name} energy`);
    doorEnergyMeters[index].setAttribute("aria-valuemax", String(door.energyRequired));
    doorEnergyMeters[index].setAttribute("aria-valuenow", String(energy));
    doorEnergyMeterFills[index].style.width = `${progress}%`;
    doorEnergyMeterFills[index].style.backgroundColor = pigment.color;
    doorEnergyMeterFills[index].style.boxShadow = `0 0 8px ${pigment.color}`;
  });
  doorRows.slice(scene.doors.length).forEach((row) => {
    row.hidden = true;
  });
}

function updateEnergySources(timestamp) {
  const player = scene.player;
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const playerFootY = scene.height * 0.78 + player.y;
  const time = timestamp / 1000;

  for (const ember of scene.embers) {
    const supportY = ember.platformIndex === undefined
      ? scene.height * 0.78
      : getPlatformBounds(scene.platforms[ember.platformIndex]).top;
    if (ember.collected
      || !player.grounded
      || Math.abs(player.x - getSceneX(ember.position)) > 36 * scale
      || Math.abs(playerFootY - supportY) > 24 * scale) {
      continue;
    }

    ember.collected = true;
    player.emberEnergy += 1;
    if (scene.guidedStage && scene.tutorial.active && scene.tutorial.step === 3) {
      scene.tutorial.emberCollected = true;
    }
    awardStageScore("embers", stageScoreAwards.ember);
    updateEmberReadout();
    updateCollectedEmberReadout();
    spawnParticleBurst(player.x, getEmberY(ember, time), "#ffba68", 12, 115);
    playEmberCollectionSound(player.emberEnergy);
  }
}

function updateThermophileNetwork() {
  const player = scene.player;
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  let newLinks = 0;

  for (const node of scene.nodes) {
    if (node.linked) {
      node.state = "linked";
      continue;
    }

    const door = scene.doors[node.doorIndex];
    const pigmentMatches = player.pigmentIndex === node.pigmentIndex
      && player.pigmentIndex === door.pigmentIndex;
    node.state = "dormant";
    if (pigmentMatches) {
      node.state = player.emberEnergy > 0 ? "attuned" : "needs-energy";
    }
    if (!pigmentMatches
      || !player.grounded
      || Math.abs(scene.height * 0.78 + player.y - getNetworkAnchorY(node)) > 20 * scale
      || player.emberEnergy <= 0
      || door.energy >= door.energyRequired
      || Math.abs(player.x - getNetworkNodeX(node)) > 36 * scale) {
      continue;
    }

    player.emberEnergy -= 1;
    door.energy += 1;
    updateEmberReadout();
    updateDoorEnergyReadout();
    node.linked = true;
    node.state = "linked";
    if (scene.guidedStage && scene.tutorial.active && scene.tutorial.step === 4) {
      scene.tutorial.networkActivated = true;
    }
    awardStageScore("nodes", stageScoreAwards.node);
    spawnParticleBurst(getNetworkNodeX(node), getNetworkNodeY(node), pigments[node.pigmentIndex].color, 12, 105);
    newLinks += 1;
  }

  const linkedCount = scene.nodes.filter((node) => node.linked).length;
  let nextNetworkState = "dormant";
  if (linkedCount === scene.nodes.length) {
    nextNetworkState = "synchronized";
  } else if (linkedCount > 0) {
    nextNetworkState = "flowing";
  } else if (scene.nodes.some((node) => node.state === "attuned")) {
    nextNetworkState = "attuned";
  } else if (scene.nodes.some((node) => node.state === "needs-energy")) {
    nextNetworkState = "needs-energy";
  }

  if (newLinks > 0) {
    networkProgress.textContent = `${linkedCount} / ${scene.nodes.length} LINKED`;
    playThermophileActivationSound(linkedCount);
  }

  if (nextNetworkState !== scene.networkState) {
    scene.networkState = nextNetworkState;
    networkStateLabel.textContent = nextNetworkState.toUpperCase();
    networkStateLabel.dataset.state = nextNetworkState;
  }
}

function updateAuxiliaryDoors(timestamp) {
  for (const door of scene.doors) {
    const networkPowered = door.energy >= door.energyRequired
      && door.nodeIndices.every((nodeIndex) => scene.nodes[nodeIndex].linked);
    if (door.state === "sealed" && networkPowered) {
      door.state = reducedMotion.matches ? "open" : "opening";
      door.activationTime = timestamp;
      spawnParticleBurst(getSceneX(door.position), scene.height * 0.78 - 62, pigments[door.pigmentIndex].color, 18, 130);
      playDoorOpeningSound();
      if (scene.guidedStage) {
        showGameFeedback("Both nodes linked! Head right to the glowing exit as the gate opens.", "success", timestamp, 6000);
      }
    }

    if (door.state === "opening") {
      door.progress = Math.min((timestamp - door.activationTime) / 850, 1);
      if (door.progress >= 1) {
        door.state = "open";
      }
    } else if (door.state === "open") {
      door.progress = 1;
    }
  }

  const openCount = scene.doors.filter((door) => door.state === "open").length;
  const openingCount = scene.doors.filter((door) => door.state === "opening").length;
  let state = "sealed";
  let label = `0 / ${scene.doors.length} SEALED`;
  if (openingCount > 0) {
    state = "opening";
    label = `${openCount + openingCount} / ${scene.doors.length} OPENING`;
  } else if (openCount === scene.doors.length) {
    state = "open";
    label = `${openCount} / ${scene.doors.length} OPEN`;
  } else if (openCount > 0) {
    state = "partial";
    label = `${openCount} / ${scene.doors.length} OPEN`;
  }

  if (doorStatus.dataset.state !== state || doorStatus.textContent !== label) {
    doorStatus.dataset.state = state;
    doorStatus.textContent = label;
  }
}

function updatePredatorThreat(timestamp) {
  const predator = scene.predator;
  if (!predator.enabled) {
    return;
  }

  const deltaTime = Math.min(Math.max((timestamp - predator.lastUpdate) / 1000, 0), 0.05);
  const player = scene.player;
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const worldSpan = scene.width - 270 * scale;
  const visionRange = worldSpan * 0.22;
  const patrolX = getSceneX(predator.position);
  const seesPlayer = Math.abs(player.x - patrolX) <= visionRange;
  if (predator.advanced) {
    const tracking = scene.selectedLevel === "vent" && seesPlayer;
    const speed = predator.patrolSpeed * (predator.detection >= predator.alertThreshold ? 1.45 : 1);
    if (tracking) {
      const direction = Math.sign(player.x - patrolX);
      predator.position = Math.max(
        predator.patrolMin,
        Math.min(predator.patrolMax, predator.position + direction * speed * deltaTime * 1.6),
      );
    } else {
      predator.position += predator.patrolDirection * speed * deltaTime;
      if (predator.position <= predator.patrolMin || predator.position >= predator.patrolMax) {
        predator.position = Math.max(predator.patrolMin, Math.min(predator.patrolMax, predator.position));
        predator.patrolDirection *= -1;
      }
    }
  }

  const inRange = Math.abs(player.x - getSceneX(predator.position)) <= visionRange;
  const camouflaged = player.pigmentIndex === predator.camouflagePigmentIndex;
  const moving = player.state === "walking" || !player.grounded;
  predator.lastUpdate = timestamp;

  if (predator.advanced) {
    if (inRange && !camouflaged) {
      predator.detection = Math.min(100, predator.detection + deltaTime * predator.detectionRate);
    } else if (inRange && moving) {
      predator.detection = Math.min(100, predator.detection + deltaTime * predator.camouflageMovementRate);
    } else {
      predator.detection = Math.max(
        0,
        predator.detection - deltaTime * (camouflaged ? predator.camouflageRecoveryRate : 13),
      );
    }
  } else {
    if (inRange && !camouflaged) {
      predator.detection = Math.min(100, predator.detection + deltaTime * 9);
    } else {
      predator.detection = Math.max(0, predator.detection - deltaTime * (camouflaged ? 24 : 13));
    }
  }

  let nextState;
  const spottedThreshold = predator.advanced ? predator.spottedThreshold : 100;
  if (timestamp < predator.spottedUntil) {
    nextState = "spotted";
  } else if (inRange
    && predator.detection >= spottedThreshold
    && timestamp >= predator.penaltyReadyAt) {
    if (predator.advanced) {
      predator.spottedUntil = timestamp + 1100;
      predator.penaltyReadyAt = timestamp + 3500;
      predator.detection = predator.alertThreshold;
      const pushDirection = player.x >= getSceneX(predator.position) ? 1 : -1;
      const horizontalInset = 135 * scale;
      player.x = Math.max(horizontalInset, Math.min(scene.width - horizontalInset, player.x + pushDirection * 46 * scale));
      player.grounded = false;
      player.platformIndex = null;
      player.velocityY = -260;
      if (player.emberEnergy > 0) {
        player.emberEnergy -= 1;
        updateEmberReadout();
      }
      setPlayerState("jumping");
      damagePlayer(30, timestamp, "Predator strike! Sol takes 30 damage and may lose a carried ember.", playPredatorCaughtSound);
    } else {
      predator.spottedUntil = timestamp + 900;
      predator.penaltyReadyAt = timestamp + 6000;
      predator.detection = 72;
      damagePlayer(10, timestamp, "The canopy eyes caught Sol. Minor health lost; Glacial can hide you again.", playPredatorCaughtSound);
    }
    nextState = "spotted";
  } else if (inRange && camouflaged && (!predator.advanced || predator.detection < predator.alertThreshold)) {
    nextState = "camouflaged";
  } else if (inRange) {
    nextState = !predator.advanced && predator.detection >= 100
      ? "spotted"
      : predator.detection >= (predator.advanced ? predator.alertThreshold : 62)
        ? "alert"
        : "watching";
  } else {
    nextState = predator.detection > 0 ? "settling" : "hidden";
  }

  const previousState = predator.state;
  predator.state = nextState;
  if (previousState !== nextState && nextState === "alert") {
    spawnParticleBurst(scene.player.x, scene.height * 0.78 + scene.player.y - 36, "#ffbd65", 7, 78);
    playPredatorWarningSound();
  }
  const roundedDetection = Math.round(predator.detection);
  if (predatorStatus.dataset.state !== predator.state) {
    predatorStatus.dataset.state = predator.state;
    predatorReadout.dataset.state = predator.state;
    predatorStatus.textContent = predator.state.toUpperCase();
    predatorHint.textContent = predator.advanced
      ? advancedPredatorMessages[predator.state]
      : predatorMessages[predator.state];
  }
  predatorMeterFill.style.width = `${roundedDetection}%`;
  if (predatorMeter.getAttribute("aria-valuenow") !== String(roundedDetection)) {
    predatorMeter.setAttribute("aria-valuenow", String(roundedDetection));
  }
}

function isPlayerAtExitDoor(player, door) {
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const doorContactDistance = 72 * scale;
  return player.grounded
    && player.platformIndex === null
    && Math.abs(player.y) < 1
    && Math.abs(player.x - getSceneX(door.position)) <= doorContactDistance;
}

function completeStage() {
  if (scene.stageComplete || scene.stageFailed) {
    return;
  }
  scene.stageComplete = true;
  awardStageScore("exit", stageScoreAwards.exit);
  awardStageScore("bonus", scene.player.emberEnergy * stageScoreAwards.spareEnergy);
  const completedLevel = levels[scene.selectedLevel];
  const nextLevelId = levelOrder[levelOrder.indexOf(scene.selectedLevel) + 1];
  saveLevelCompletion(scene.selectedLevel);
  document.querySelector("#victory-title").textContent = `LEVEL ${completedLevel.number} COMPLETE`;
  victoryCopy.textContent = nextLevelId
    ? `Level ${levels[nextLevelId].number} unlocked. Return to the habitat list to continue.`
    : "All habitats complete. You have mastered the chromatic jungle.";
  finalScore.textContent = String(scene.score.total);
  stageVictory.hidden = false;
  stageScoreSummary.hidden = false;
  gameEndOverlay.hidden = false;
  tutorialAction.hidden = true;
  setPlayerState("complete");
  document.querySelector("#victory-retry-button").focus();
  playTone(1040);
}

function updateGuidedObjective() {
  if (!scene.guidedStage || scene.stageFailed) {
    return;
  }

  const player = scene.player;
  const door = scene.doors[0];
  if (door.state === "open" && isPlayerAtExitDoor(player, door)) {
    completeStage();
    return;
  }

  tutorialAction.hidden = scene.stageComplete;
  const pigment = pigments[door.pigmentIndex];
  const tutorial = scene.tutorial;
  if (tutorial.active) {
    const allEmbersCollected = scene.embers.length > 0
      && scene.embers.every((ember) => ember.collected);
    const allNodesLinked = scene.nodes.length > 0
      && scene.nodes.every((node) => node.linked);
    const stepComplete = [
      tutorial.moved,
      tutorial.jumped && player.grounded,
      tutorial.pigmentChanged && player.pigmentIndex === door.pigmentIndex,
      tutorial.emberCollected,
      tutorial.networkActivated && allNodesLinked,
      door.state === "open" && performance.now() - tutorial.stepStartedAt >= 1200,
    ];
    if (stepComplete[tutorial.step]) {
      advanceTutorialStep(tutorial);
    }
    if (tutorial.active) {
      const currentStep = tutorialSteps[tutorial.step];
      const stepLabel = String(tutorial.step + 1).padStart(2, "0");
      if (guideStep.textContent !== stepLabel) {
        guideStep.textContent = stepLabel;
      }
      guideCount.hidden = false;
      const countLabel = `STEP ${tutorial.step + 1} OF ${tutorialSteps.length}`;
      if (guideCount.textContent !== countLabel) {
        guideCount.textContent = countLabel;
      }
      if (guideTitle.textContent !== currentStep.title) {
        guideTitle.textContent = currentStep.title;
      }
      let copy = currentStep.copy;
      let canContinue = false;

      if (tutorial.step === 2
        && player.pigmentIndex === door.pigmentIndex
        && !tutorial.pigmentChanged) {
        copy = "Sol is already Glacial. Continue to review pigment switching, or cycle the pigments to try it.";
        canContinue = true;
      } else if (tutorial.step === 3 && allEmbersCollected && !tutorial.emberCollected) {
        copy = "All available embers are collected. Continue to review how charges power the network.";
        canContinue = true;
      } else if (tutorial.step === 4 && allNodesLinked && !tutorial.networkActivated) {
        copy = "Both nodes are already active. Continue to review how matching pigment and ember charges activate the network.";
        canContinue = true;
      }

      if (guideCopy.textContent !== copy) {
        guideCopy.textContent = copy;
      }
      tutorialAction.hidden = scene.stageComplete;
      const action = canContinue ? "continue" : "skip";
      const actionLabel = canContinue ? "CONTINUE" : "SKIP TUTORIAL";
      if (tutorialAction.dataset.action !== action) {
        tutorialAction.dataset.action = action;
      }
      if (tutorialAction.textContent !== actionLabel) {
        tutorialAction.textContent = actionLabel;
      }
      return;
    }
  }

  guideCount.hidden = true;
  let step = "01";
  let title = "Gather ember energy";
  let copy = "Collect two glowing embers. Jump onto the calm vine platforms to find more.";

  if (scene.stageComplete) {
    step = "✓";
    title = "Stage complete";
    copy = "You powered the thermophile network and reached the auxiliary exit.";
  } else if (door.state === "open") {
    step = "03";
    title = "Reach the auxiliary exit";
    copy = "The gate is open. Walk to the glowing door at the far right.";
    if (isPlayerAtExitDoor(player, door)) {
      completeStage();
      step = "✓";
      title = "Stage complete";
      copy = "You powered the thermophile network and reached the auxiliary exit.";
    }
  } else if (door.state === "opening") {
    step = "03";
    title = "Exit door opening";
    copy = "The network is powering the auxiliary exit. Get ready to move right.";
  } else if (door.energy + player.emberEnergy < door.energyRequired) {
    const remaining = door.energyRequired - door.energy - player.emberEnergy;
    copy = `Collect ${remaining} more ember ${remaining === 1 ? "charge" : "charges"} to power the exit.`;
  } else if (player.pigmentIndex !== door.pigmentIndex) {
    step = "02";
    title = `Shift to ${pigment.name}`;
    copy = `Press C or SHIFT PIGMENT, then approach the matching nodes on the raised platforms.`;
  } else {
    step = "02";
    title = "Charge the main network";
    copy = `Transfer ember energy to both ${pigment.name} nodes. ${door.energy} of ${door.energyRequired} door charges transferred.`;
  }

  if (guideStep.textContent !== step) {
    guideStep.textContent = step;
  }
  if (guideTitle.textContent !== title) {
    guideTitle.textContent = title;
  }
  if (guideCopy.textContent !== copy) {
    guideCopy.textContent = copy;
  }
  tutorialAction.dataset.action = "replay";
  tutorialAction.textContent = tutorial.completed ? "REPLAY TUTORIAL" : "START TUTORIAL";
}

function updateStandardStageProgression() {
  if (scene.guidedStage || scene.stageComplete || scene.stageFailed) {
    return;
  }

  const allDoorsOpen = scene.doors.length > 0 && scene.doors.every((door) => door.state === "open");
  const exitDoor = scene.doors.find((door) => door.position === 1);
  if (allDoorsOpen && exitDoor) {
    gameStatusCopy.textContent = "Both networks are powered. Reach the East Gate to complete the stage.";
    if (isPlayerAtExitDoor(scene.player, exitDoor)) {
      completeStage();
    }
  } else if (scene.doors.some((door) => door.state === "open")) {
    const nextDoor = scene.doors.find((door) => door.state !== "open");
    if (nextDoor) {
      const remaining = Math.max(0, nextDoor.energyRequired - nextDoor.energy);
      const pigment = pigments[nextDoor.pigmentIndex].name;
      gameStatusCopy.textContent = `${nextDoor.name} still needs ${remaining} ${pigment} ${remaining === 1 ? "charge" : "charges"}.`;
    }
  } else if (scene.selectedLevel === "ember" && scene.player.heat >= 70) {
    gameStatusCopy.textContent = "Heat is building. Jump clear or shift to Glacial before the platform flares.";
  } else if (scene.selectedLevel === "ember") {
    gameStatusCopy.textContent = "Collect ember charges for both gates: 2 Glacial for West, 2 Ember for East. Watch the heated lane, cracked tiles, and scanning eyes.";
  } else {
    gameStatusCopy.textContent = "Collect ember charges, match each network’s pigment, and power both gates.";
  }
}

function drawEnergyEmbers(timestamp) {
  const time = reducedMotion.matches ? 0 : timestamp / 1000;

  for (const ember of scene.embers) {
    if (ember.collected) {
      continue;
    }

    const x = getSceneX(ember.position);
    const y = getEmberY(ember, time);
    const glow = context.createRadialGradient(x, y, 0, x, y, 35);
    glow.addColorStop(0, "#ffb46b85");
    glow.addColorStop(1, "#ff8c4700");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, 35, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(x, y);
    context.rotate(Math.PI / 4 + Math.sin(time + ember.phase) * 0.12);
    context.shadowColor = "#ffad70";
    context.shadowBlur = 14;
    const core = context.createLinearGradient(-9, -9, 9, 9);
    core.addColorStop(0, "#fff3c2");
    core.addColorStop(0.45, "#ffb86b");
    core.addColorStop(1, "#e96743");
    context.fillStyle = core;
    context.fillRect(-8, -8, 16, 16);
    context.shadowBlur = 0;
    context.strokeStyle = "rgb(255 235 186 / 82%)";
    context.lineWidth = 1;
    context.strokeRect(-8, -8, 16, 16);
    context.restore();
  }
}

function drawThermophileNetwork(timestamp) {
  const groundY = scene.height * 0.78;
  const time = reducedMotion.matches ? 0 : timestamp / 1000;

  context.save();
  for (const door of scene.doors) {
    for (const nodeIndex of door.nodeIndices) {
      drawDoorVine(door, scene.nodes[nodeIndex], nodeIndex, groundY, time);
    }
  }

  scene.doors.forEach((door, index) => {
    drawNetworkVine(
      scene.nodes[door.nodeIndices[0]],
      scene.nodes[door.nodeIndices[1]],
      index,
      time,
    );
  });
  scene.extraVineLinks.forEach(([firstIndex, secondIndex], index) => {
    drawNetworkVine(
      scene.nodes[firstIndex],
      scene.nodes[secondIndex],
      scene.doors.length + index,
      time,
    );
  });

  scene.nodes.forEach((node, index) => {
    const x = getNetworkNodeX(node);
    const anchorY = getNetworkAnchorY(node);
    const y = anchorY - 47;
    const pigment = pigments[node.pigmentIndex];
    const pulse = reducedMotion.matches ? 0 : (Math.sin(time * 2.2 + index) + 1) * 0.5;
    const active = node.state !== "dormant";
    const radius = node.linked ? 14 : active ? 13 : 11 + pulse * 2;
    const haloRadius = node.linked ? 43 : active ? 40 : 35;
    const halo = context.createRadialGradient(x, y, 0, x, y, haloRadius);
    halo.addColorStop(0, `${pigment.color}${node.linked ? "70" : active ? "58" : "30"}`);
    halo.addColorStop(1, `${pigment.color}00`);

    context.fillStyle = halo;
    context.beginPath();
    context.arc(x, y, haloRadius, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.moveTo(x, anchorY - 3);
    context.lineTo(x, y + radius);
    context.strokeStyle = `${pigment.color}${active ? "c0" : "55"}`;
    context.lineWidth = active ? 2.5 : 1.5;
    context.stroke();

    context.fillStyle = "#13211d";
    context.beginPath();
    context.ellipse(x, anchorY, 20, 6, 0, 0, Math.PI * 2);
    context.fill();

    const orb = context.createRadialGradient(x - 4, y - 5, 1, x, y, radius);
    orb.addColorStop(0, "#f5ffe8");
    orb.addColorStop(0.24, active ? pigment.color : `${pigment.color}b0`);
    orb.addColorStop(1, active ? pigment.color : "#29423b");
    context.fillStyle = orb;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.lineWidth = 1.5;
    context.strokeStyle = node.linked ? "#f5ffe8" : active ? pigment.color : `${pigment.color}80`;
    context.stroke();

    if (node.linked) {
      context.fillStyle = "#10201b";
      context.font = "bold 12px system-ui, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("✓", x, y + 1);
    } else if (node.state === "attuned") {
      context.strokeStyle = `${pigment.color}c0`;
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, radius + 5 + pulse * 3, 0, Math.PI * 2);
      context.stroke();
    }
  });
  context.restore();
}

function drawDoorVine(door, node, index, groundY, time) {
  const nodeX = getNetworkNodeX(node);
  const nodeY = getNetworkNodeY(node);
  const doorX = getSceneX(door.position);
  const doorY = groundY - 105;
  const pigment = pigments[node.pigmentIndex];
  const active = node.linked;
  const controlX = (nodeX + doorX) / 2;
  const controlY = groundY - 135 - (index % 2) * 12;

  context.beginPath();
  context.moveTo(nodeX, nodeY);
  context.quadraticCurveTo(controlX, controlY, doorX, doorY);
  context.lineWidth = 5;
  context.lineCap = "round";
  context.strokeStyle = "#132723";
  context.stroke();
  context.beginPath();
  context.moveTo(nodeX, nodeY);
  context.quadraticCurveTo(controlX, controlY, doorX, doorY);
  context.lineWidth = active ? 2.8 : 1.5;
  context.strokeStyle = `${pigment.color}${active ? "d0" : "38"}`;
  context.shadowColor = pigment.color;
  context.shadowBlur = active ? 11 : 0;
  context.stroke();
  context.shadowBlur = 0;

  if (active) {
    const point = getQuadraticPoint(nodeX, nodeY, controlX, controlY, doorX, doorY, (time * 0.28 + index * 0.22) % 1);
    context.fillStyle = pigment.color;
    context.shadowColor = pigment.color;
    context.shadowBlur = 9;
    context.beginPath();
    context.arc(point.x, point.y, 2.6, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  }
}

function drawAuxiliaryDoors(timestamp) {
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const groundY = scene.height * 0.78;

  for (const door of scene.doors) {
    const x = getSceneX(door.position);
    const width = 78 * scale;
    const height = 138 * scale;
    const bottom = groundY - 5;
    const top = bottom - height;
    const firstColor = pigments[scene.nodes[door.nodeIndices[0]].pigmentIndex].color;
    const secondColor = pigments[scene.nodes[door.nodeIndices[1]].pigmentIndex].color;
    const powered = door.nodeIndices.some((nodeIndex) => scene.nodes[nodeIndex].linked);
    const opening = 1 - (1 - door.progress) ** 3;
    const frame = context.createLinearGradient(x - width / 2, top, x + width / 2, bottom);
    frame.addColorStop(0, powered ? firstColor : "#3e5b50");
    frame.addColorStop(1, powered ? secondColor : "#263b35");

    context.save();
    context.shadowColor = powered ? firstColor : "#12211d";
    context.shadowBlur = powered ? 19 : 6;
    drawDoorArch(x, top, bottom, width);
    context.fillStyle = "#14231f";
    context.fill();
    context.lineWidth = 5 * scale;
    context.strokeStyle = frame;
    context.stroke();
    context.shadowBlur = 0;

    context.save();
    drawDoorArch(x, top + 5 * scale, bottom - 4 * scale, width - 10 * scale);
    context.clip();
    const portal = context.createLinearGradient(x, top, x, bottom);
    portal.addColorStop(0, "#111c20");
    portal.addColorStop(0.55, powered ? `${firstColor}2b` : "#1a2825");
    portal.addColorStop(1, "#07110f");
    context.fillStyle = portal;
    context.fillRect(x - width / 2, top, width, height);

    if (opening > 0) {
      const portalGlow = context.createRadialGradient(x, top + height * 0.57, 0, x, top + height * 0.57, width * 0.8);
      portalGlow.addColorStop(0, `${secondColor}${Math.round(opening * 95).toString(16).padStart(2, "0")}`);
      portalGlow.addColorStop(1, `${firstColor}00`);
      context.fillStyle = portalGlow;
      context.fillRect(x - width / 2, top, width, height);
    }

    const panelWidth = width / 2 - 3 * scale;
    const panelOffset = opening * panelWidth;
    const panelGradient = context.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
    panelGradient.addColorStop(0, `${firstColor}9c`);
    panelGradient.addColorStop(1, `${secondColor}9c`);
    context.fillStyle = panelGradient;
    context.fillRect(x - width / 2 + 5 * scale - panelOffset, top + 5 * scale, panelWidth, height - 10 * scale);
    context.fillRect(x + 1 * scale + panelOffset, top + 5 * scale, panelWidth, height - 10 * scale);
    context.restore();

    drawDoorArch(x, top, bottom, width);
    context.lineWidth = 2 * scale;
    context.strokeStyle = powered ? "#dff9d1" : "rgb(169 204 181 / 48%)";
    context.stroke();
    context.fillStyle = powered ? secondColor : "#70887a";
    for (const side of [-1, 1]) {
      context.beginPath();
      context.arc(x + side * width * 0.39, top + height * 0.48, 2.5 * scale, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    const elapsed = timestamp - door.activationTime;
    if (door.state !== "sealed" && elapsed >= 0 && elapsed < 1000 && !reducedMotion.matches) {
      const effectProgress = elapsed / 1000;
      context.save();
      context.globalAlpha = 1 - effectProgress;
      context.strokeStyle = firstColor;
      context.shadowColor = firstColor;
      context.shadowBlur = 16;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x, top + height * 0.55, (12 + effectProgress * 54) * scale, 0, Math.PI * 2);
      context.stroke();
      for (let spark = 0; spark < 8; spark += 1) {
        const angle = (spark / 8) * Math.PI * 2;
        const distance = (20 + effectProgress * 42) * scale;
        context.fillStyle = spark % 2 === 0 ? firstColor : secondColor;
        context.beginPath();
        context.arc(x + Math.cos(angle) * distance, top + height * 0.55 + Math.sin(angle) * distance, 2 * scale, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  }
}

function drawDoorArch(x, top, bottom, width) {
  const halfWidth = width / 2;
  context.beginPath();
  context.moveTo(x - halfWidth, bottom);
  context.lineTo(x - halfWidth, top + halfWidth);
  context.quadraticCurveTo(x - halfWidth, top, x, top);
  context.quadraticCurveTo(x + halfWidth, top, x + halfWidth, top + halfWidth);
  context.lineTo(x + halfWidth, bottom);
  context.closePath();
}

function drawNetworkVine(first, second, index, time) {
  const firstX = getNetworkNodeX(first);
  const secondX = getNetworkNodeX(second);
  const firstY = getNetworkNodeY(first);
  const secondY = getNetworkNodeY(second);
  const control = { x: (firstX + secondX) / 2, y: (firstY + secondY) / 2 - 58 - (index % 2) * 15 };
  const firstPigment = pigments[first.pigmentIndex];
  const secondPigment = pigments[second.pigmentIndex];
  const firstActive = first.state === "linked" || first.state === "attuned";
  const secondActive = second.state === "linked" || second.state === "attuned";
  const energized = firstActive || secondActive;
  const vine = () => {
    context.beginPath();
    context.moveTo(firstX, firstY);
    context.quadraticCurveTo(control.x, control.y, secondX, secondY);
  };
  const gradient = context.createLinearGradient(firstX, firstY, secondX, secondY);
  gradient.addColorStop(0, `${firstPigment.color}${firstActive ? "e0" : "50"}`);
  gradient.addColorStop(1, `${secondPigment.color}${secondActive ? "e0" : "50"}`);

  vine();
  context.strokeStyle = "#132723";
  context.lineWidth = 7;
  context.lineCap = "round";
  context.stroke();

  vine();
  context.strokeStyle = gradient;
  context.lineWidth = energized ? 3.4 : 2;
  context.shadowColor = firstActive ? firstPigment.color : secondPigment.color;
  context.shadowBlur = energized ? 13 : 3;
  context.stroke();
  context.shadowBlur = 0;

  const firstLeafPoint = getQuadraticPoint(firstX, firstY, control.x, control.y, secondX, secondY, 0.28);
  drawLeaf(firstLeafPoint.x, firstLeafPoint.y, energized ? 16 : 12, -1, firstPigment.color, time + index);
  const secondLeafPoint = getQuadraticPoint(firstX, firstY, control.x, control.y, secondX, secondY, 0.72);
  drawLeaf(secondLeafPoint.x, secondLeafPoint.y, energized ? 16 : 12, 1, secondPigment.color, time + index + 1);

  if (energized) {
    const progress = (time * 0.3 + index * 0.37) % 1;
    const spark = getQuadraticPoint(firstX, firstY, control.x, control.y, secondX, secondY, progress);
    const sparkColor = firstActive ? firstPigment.color : secondPigment.color;
    context.fillStyle = sparkColor;
    context.shadowColor = sparkColor;
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(spark.x, spark.y, 3.2, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  }
}

function getQuadraticPoint(startX, startY, controlX, controlY, endX, endY, progress) {
  const inverse = 1 - progress;
  return {
    x: inverse * inverse * startX + 2 * inverse * progress * controlX + progress * progress * endX,
    y: inverse * inverse * startY + 2 * inverse * progress * controlY + progress * progress * endY,
  };
}

function drawChameleon(timestamp) {
  const player = scene.player;
  const scale = Math.max(0.62, Math.min(0.95, scene.width / 1150));
  const time = timestamp / 1000;
  const walking = player.state === "walking";
  const bob = walking
    ? Math.abs(Math.sin(player.walkCycle)) * 4
    : Math.sin(time * 2.2) * 2;
  const breath = 1 + Math.sin(time * 2.1) * 0.025;
  const groundY = scene.height * 0.78;
  const bodyColor = `hsl(${player.hue} 55% 61%)`;
  const shadeColor = `hsl(${player.hue} 50% 38%)`;
  const lightColor = `hsl(${player.hue} 70% 78%)`;
  const shadowScale = Math.max(0.35, 1 + player.y / 180);

  context.save();
  context.globalAlpha = 0.32 * shadowScale;
  context.fillStyle = "#07110f";
  context.beginPath();
  context.ellipse(player.x, groundY + 10, 52 * scale * shadowScale, 10 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  context.translate(player.x, groundY + player.y - bob);
  context.scale(player.facing * scale, scale);
  context.scale(1, breath);

  const tailGradient = context.createLinearGradient(-125, -60, -35, -10);
  tailGradient.addColorStop(0, shadeColor);
  tailGradient.addColorStop(0.7, bodyColor);
  tailGradient.addColorStop(1, lightColor);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = tailGradient;
  context.lineWidth = 12;
  context.beginPath();
  context.moveTo(-39, -22);
  context.bezierCurveTo(-78, -47, -111, -18, -118, -37);
  context.bezierCurveTo(-127, -61, -95, -78, -80, -59);
  context.bezierCurveTo(-70, -47, -82, -37, -93, -43);
  context.stroke();

  drawChameleonLeg(-29, player.walkCycle, 0, shadeColor);
  drawChameleonLeg(25, player.walkCycle, Math.PI, shadeColor);

  context.beginPath();
  context.ellipse(-4, -28, 57, 32, -0.07, 0, Math.PI * 2);
  const bodyGradient = context.createLinearGradient(-30, -57, 26, 4);
  bodyGradient.addColorStop(0, lightColor);
  bodyGradient.addColorStop(0.45, bodyColor);
  bodyGradient.addColorStop(1, shadeColor);
  context.fillStyle = bodyGradient;
  context.shadowColor = `${bodyColor}`;
  context.shadowBlur = 18;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.ellipse(9, -15, 29, 13, 0.08, 0, Math.PI * 2);
  context.fillStyle = `hsl(${player.hue + 24} 58% 70% / 72%)`;
  context.fill();

  for (const spot of [[-33, -36, 5], [-12, -46, 4], [9, -40, 4], [25, -27, 3]]) {
    context.globalAlpha = 0.35;
    context.fillStyle = lightColor;
    context.beginPath();
    context.arc(spot[0], spot[1], spot[2], 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  context.fillStyle = bodyGradient;
  context.beginPath();
  context.ellipse(42, -50, 29, 25, -0.1, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(64, -45, 20, 10, -0.05, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#f4f0d7";
  context.beginPath();
  context.arc(49, -58, 11, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = `hsl(${player.hue + 148} 54% 26%)`;
  context.beginPath();
  context.arc(52, -58, 6.5, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#10201b";
  context.beginPath();
  context.arc(54, -58, 3.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fffde9";
  context.beginPath();
  context.arc(54.5, -60, 1.4, 0, Math.PI * 2);
  context.fill();

  if (time % 4.7 > 4.55) {
    context.fillStyle = bodyColor;
    context.beginPath();
    context.ellipse(49, -58, 11, 6, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.strokeStyle = shadeColor;
  context.lineWidth = 1.7;
  context.beginPath();
  context.moveTo(52, -39);
  context.quadraticCurveTo(64, -35, 75, -42);
  context.stroke();

  drawChameleonLeg(-18, player.walkCycle, Math.PI, bodyColor);
  drawChameleonLeg(30, player.walkCycle, 0, bodyColor);
  context.restore();
}

function drawChameleonLeg(attachX, walkCycle, phase, color) {
  const jumping = scene.player.state === "jumping";
  const stride = jumping
    ? Math.sin(walkCycle + phase) * 2
    : scene.player.state === "walking"
      ? Math.sin(walkCycle + phase) * 11
      : Math.sin(walkCycle + phase) * 1.5;
  const footX = attachX + stride;
  const footY = jumping ? -4 : 8 + Math.abs(stride) * 0.12;

  context.strokeStyle = color;
  context.lineWidth = 8;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(attachX, -14);
  context.quadraticCurveTo(attachX + stride * 0.35, -1, footX, footY);
  context.lineTo(footX + 8, footY);
  context.stroke();

  context.lineWidth = 2.2;
  context.beginPath();
  context.moveTo(footX + 5, footY);
  context.lineTo(footX + 11, footY + 2);
  context.moveTo(footX + 4, footY - 1);
  context.lineTo(footX + 9, footY - 4);
  context.stroke();
}

function render(timestamp) {
  animationFrameId = null;
  drawBackground(timestamp);
  if (scene.playing) {
    if (!scene.stageComplete && !scene.stageFailed) {
      updatePlayer(timestamp);
      updateEnergySources(timestamp);
      updateThermophileNetwork();
      updateAuxiliaryDoors(timestamp);
      updatePredatorThreat(timestamp);
      updateThermalHazards(timestamp);
    }
    updateStandardStageProgression();
    updateGuidedObjective();
    updateLevelProgressReadout();
    updateGameFeedback(timestamp);
    drawPlatforms(timestamp);
    drawPredatorEyes(timestamp);
    drawEnergyEmbers(timestamp);
    drawAuxiliaryDoors(timestamp);
    drawThermophileNetwork(timestamp);
    drawParticleEffects(timestamp);
    drawChameleon(timestamp);
  }
  if (!document.hidden) {
    animationFrameId = window.requestAnimationFrame(render);
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    pressedKeys.clear();
    touchDirections.clear();
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    stopJungleMusic();
    return;
  }

  const now = performance.now();
  scene.player.lastUpdate = 0;
  scene.player.heatLastUpdate = now;
  scene.predator.lastUpdate = now;
  scene.effectLastUpdate = 0;
  if (scene.playing && soundEnabled && volume > 0) {
    startJungleMusic();
  }
  if (animationFrameId === null) {
    animationFrameId = window.requestAnimationFrame(render);
  }
}

function ensureAudioContext() {
  if (!soundEnabled || volume <= 0) {
    return null;
  }

  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) {
    return null;
  }

  audioContext ??= new AudioContextConstructor();
  if (!sfxMasterGain) {
    sfxMasterGain = audioContext.createGain();
    sfxMasterGain.connect(audioContext.destination);
    musicMasterGain = audioContext.createGain();
    musicMasterGain.connect(audioContext.destination);
  }
  updateAudioMix();

  if (audioContext.state === "suspended" && !audioResumePending) {
    audioResumePending = true;
    audioContext.resume()
      .catch((error) => console.warn("Audio playback could not be resumed.", error))
      .finally(() => {
        audioResumePending = false;
      });
  }

  return audioContext;
}

function updateAudioMix() {
  if (!audioContext || !sfxMasterGain || !musicMasterGain) {
    return;
  }
  const now = audioContext.currentTime;
  sfxMasterGain.gain.setTargetAtTime(soundEnabled ? volume * 0.52 : 0, now, 0.04);
  musicMasterGain.gain.setTargetAtTime(soundEnabled && scene.playing ? volume * 0.24 : 0, now, 0.08);
}

function playSynthTone(frequency, endFrequency, duration, waveform, level, offset = 0, destination = null) {
  const audio = ensureAudioContext();
  const output = destination || sfxMasterGain;
  if (!audio || !output) {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audio.currentTime + offset;

  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency > 0 && endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  }
  gain.gain.setValueAtTime(Math.max(level, 0.001), start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  oscillator.connect(gain);
  gain.connect(output);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function playTone(frequency = 540) {
  playSynthTone(frequency, frequency * 1.35, 0.13, "sine", 0.14);
}

function playFootstepSound(platformIndex) {
  const pitch = platformIndex === null ? 105 : 145;
  playSynthTone(pitch, pitch * 0.72, 0.07, "triangle", 0.11);
}

function playJumpSound() {
  playSynthTone(260, 440, 0.18, "triangle", 0.13);
  playSynthTone(520, 760, 0.12, "sine", 0.07, 0.035);
}

function playEmberCollectionSound(energy) {
  const pitch = 620 + Math.min(energy, 5) * 55;
  playSynthTone(pitch, pitch * 1.5, 0.22, "sine", 0.13);
  playSynthTone(pitch * 1.5, pitch * 1.8, 0.3, "sine", 0.09, 0.065);
}

function playThermophileActivationSound(linkedCount) {
  const root = 420 + Math.min(linkedCount, 6) * 24;
  playSynthTone(root, root * 1.08, 0.28, "triangle", 0.15);
  playSynthTone(root * 1.25, root * 1.4, 0.3, "sine", 0.11, 0.07);
  playSynthTone(root * 1.5, root * 1.62, 0.38, "sine", 0.1, 0.14);
}

function playDoorOpeningSound() {
  playSynthTone(180, 360, 0.72, "triangle", 0.16);
  playSynthTone(270, 540, 0.62, "sine", 0.12, 0.08);
  playSynthTone(720, 980, 0.42, "sine", 0.07, 0.24);
}

function playPredatorWarningSound() {
  playSynthTone(460, 310, 0.24, "triangle", 0.13);
  playSynthTone(340, 235, 0.3, "sine", 0.09, 0.18);
}

function playPredatorCaughtSound() {
  playSynthTone(220, 110, 0.35, "sawtooth", 0.14);
  playSynthTone(330, 165, 0.42, "triangle", 0.1, 0.06);
}

function playHeatWarningSound() {
  playSynthTone(310, 140, 0.3, "sawtooth", 0.12);
  playSynthTone(230, 120, 0.38, "triangle", 0.08, 0.08);
}

function startJungleMusic() {
  const audio = ensureAudioContext();
  if (!audio || !scene.playing || jungleMusicTimer !== null) {
    return;
  }

  const addDrone = (frequency, waveform, level) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = waveform;
    oscillator.frequency.value = frequency;
    gain.gain.value = level;
    oscillator.connect(gain);
    gain.connect(musicMasterGain);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start();
    jungleMusicNodes.push(oscillator);
  };
  addDrone(55, "sine", 0.16);
  addDrone(82.41, "triangle", 0.035);
  addDrone(164.81, "sine", 0.025);

  const motif = [659.25, 0, 783.99, 987.77, 0, 587.33, 698.46, 0, 523.25, 783.99];
  jungleMusicStep = 0;
  jungleMusicTimer = window.setInterval(() => {
    if (!scene.playing || !soundEnabled || volume <= 0) {
      return;
    }
    const note = motif[jungleMusicStep % motif.length];
    jungleMusicStep += 1;
    if (note > 0) {
      playSynthTone(note, note * 0.985, 0.58, "sine", 0.1, 0, musicMasterGain);
    }
  }, 720);
}

function stopJungleMusic() {
  if (jungleMusicTimer !== null) {
    window.clearInterval(jungleMusicTimer);
    jungleMusicTimer = null;
  }
  if (audioContext) {
    if (musicMasterGain) {
      musicMasterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.025);
    }
    const stopAt = audioContext.currentTime + 0.08;
    jungleMusicNodes.forEach((oscillator) => oscillator.stop(stopAt));
  }
  jungleMusicNodes.length = 0;
  jungleMusicStep = 0;
}

function spawnParticleBurst(x, y, color, count, speed) {
  const particleCount = reducedMotion.matches ? Math.ceil(count / 2) : count;
  for (let index = 0; index < particleCount; index += 1) {
    const angle = (index / particleCount) * Math.PI * 2 + Math.random() * 0.22;
    const velocity = speed * (0.55 + Math.random() * 0.75);
    scene.effectParticles.push({
      x,
      y,
      velocityX: Math.cos(angle) * velocity,
      velocityY: Math.sin(angle) * velocity,
      radius: 1.4 + Math.random() * 2.2,
      age: 0,
      lifetime: 0.35 + Math.random() * 0.35,
      color,
    });
  }
  if (scene.effectParticles.length > 180) {
    scene.effectParticles.splice(0, scene.effectParticles.length - 180);
  }
}

function drawParticleEffects(timestamp) {
  const deltaTime = scene.effectLastUpdate
    ? Math.min((timestamp - scene.effectLastUpdate) / 1000, 0.05)
    : 0;
  scene.effectLastUpdate = timestamp;
  if (scene.effectParticles.length === 0) {
    return;
  }

  context.save();
  for (let index = scene.effectParticles.length - 1; index >= 0; index -= 1) {
    const particle = scene.effectParticles[index];
    particle.age += deltaTime;
    if (particle.age >= particle.lifetime) {
      scene.effectParticles.splice(index, 1);
      continue;
    }
    particle.x += particle.velocityX * deltaTime;
    particle.y += particle.velocityY * deltaTime;
    particle.velocityY += 65 * deltaTime;
    context.globalAlpha = 1 - particle.age / particle.lifetime;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 8;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function updateLevelCardStates() {
  document.querySelectorAll(".level-card").forEach((button) => {
    const levelId = button.dataset.level;
    const levelIndex = levelOrder.indexOf(levelId);
    const unlocked = isLevelUnlocked(levelId);
    const completed = completedLevels.has(levelId);
    const status = button.querySelector(".level-progress");
    const selected = unlocked && levelId === scene.selectedLevel;

    button.disabled = !unlocked;
    button.setAttribute("aria-disabled", String(!unlocked));
    button.setAttribute("aria-pressed", String(selected));
    button.classList.toggle("locked", !unlocked);
    button.classList.toggle("completed", completed);
    button.classList.toggle("selected", selected);
    status.dataset.state = completed ? "complete" : unlocked ? "available" : "locked";
    status.textContent = completed
      ? "COMPLETE"
      : unlocked
        ? selected ? "SELECTED" : "AVAILABLE"
        : `LOCKED · COMPLETE LEVEL ${levels[levelOrder[levelIndex - 1]].number}`;
  });
  levelNumber.textContent = levels[scene.selectedLevel].number;
}

function getUnlockRequirement(levelId) {
  const index = levelOrder.indexOf(levelId);
  return index > 0 ? levels[levelOrder[index - 1]] : null;
}

function saveLevelCompletion(levelId) {
  completedLevels.add(levelId);
  levelLockMessage.textContent = "";
  if (progressionStorageAvailable) {
    try {
      window.localStorage.setItem(`${progressionStoragePrefix}${levelId}`, "true");
    } catch (error) {
      progressionStorageAvailable = false;
      console.error("Level completion was recorded for this session, but could not be saved to browser storage.", error);
      levelLockMessage.textContent = "Progress is unlocked for this session, but browser storage is unavailable. It may reset after reload.";
    }
  }
  updateLevelCardStates();
}

function selectLevel(levelId) {
  const level = levels[levelId];
  if (!level) {
    levelLockMessage.textContent = "That habitat could not be found. Choose an available habitat.";
    return;
  }
  if (!isLevelUnlocked(levelId)) {
    const requirement = getUnlockRequirement(levelId);
    levelLockMessage.textContent = `${level.name} is locked. Complete Level ${requirement.number} first.`;
    return;
  }

  scene.selectedLevel = levelId;
  levelLockMessage.textContent = "";
  updateLevelCardStates();
  playTone(440 + Number(level.number) * 55);
}

function startExpedition(focusSelector = "#return-button") {
  if (!levels[scene.selectedLevel] || !isLevelUnlocked(scene.selectedLevel)) {
    scene.selectedLevel = levelOrder[0];
    levelLockMessage.textContent = "That habitat is locked. Complete each earlier level to unlock it.";
    updateLevelCardStates();
    return;
  }
  const level = levels[scene.selectedLevel];
  const player = scene.player;
  scene.playing = true;
  setupThermophileNetwork();
  player.pigmentIndex = 0;
  player.hue = pigments[0].hue;
  player.x = scene.guidedStage
    ? getSceneX(0.12)
    : scene.selectedLevel === "ember" ? getSceneX(0.08) : scene.width * 0.72;
  player.y = 0;
  player.velocityY = 0;
  player.grounded = true;
  player.platformIndex = null;
  player.lastUpdate = 0;
  player.nextFootstepAt = 0;
  player.walkCycle = 0;
  updatePigmentReadout();
  setPlayerState("idle");
  updateGuidedObjective();
  gameModeLabel.textContent = scene.guidedStage
    ? "LEVEL 01 · GUIDED STAGE"
    : `LEVEL ${level.number} · DUAL NETWORK`;
  activeLevelName.textContent = level.name;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  document.body.classList.add("is-playing");
  playTone(660);
  document.querySelector(focusSelector).focus();
  startJungleMusic();
}

function restartCurrentLevel() {
  startExpedition("#return-button");
}

function initializeLevelSelectionFromUrl() {
  const requestedLevel = new URLSearchParams(window.location.search).get("level");
  if (!requestedLevel) {
    updateLevelCardStates();
    return;
  }
  if (!levels[requestedLevel]) {
    levelLockMessage.textContent = "That habitat URL is not recognized. Choose an available habitat.";
    updateLevelCardStates();
    return;
  }
  if (!isLevelUnlocked(requestedLevel)) {
    const requirement = getUnlockRequirement(requestedLevel);
    levelLockMessage.textContent = `${levels[requestedLevel].name} is locked. Complete Level ${requirement.number} first.`;
    updateLevelCardStates();
    return;
  }

  scene.selectedLevel = requestedLevel;
  updateLevelCardStates();
}

function returnToMenu() {
  scene.playing = false;
  stopJungleMusic();
  updateAudioMix();
  pressedKeys.clear();
  touchDirections.clear();
  gameScreen.hidden = true;
  document.body.classList.remove("is-playing");
  menuScreen.hidden = false;
  document.querySelector("#play-button").focus();
}

document.querySelectorAll(".level-card").forEach((button) => {
  button.addEventListener("click", () => selectLevel(button.dataset.level));
});

document.querySelector("#play-button").addEventListener("click", () => startExpedition());
document.querySelector("#return-button").addEventListener("click", returnToMenu);
document.querySelector("#victory-retry-button").addEventListener("click", restartCurrentLevel);
document.querySelector("#game-over-retry-button").addEventListener("click", restartCurrentLevel);
document.querySelector("#victory-menu-button").addEventListener("click", returnToMenu);
document.querySelector("#game-over-menu-button").addEventListener("click", returnToMenu);
tutorialAction.addEventListener("click", () => {
  if (!scene.guidedStage) {
    return;
  }
  if (scene.tutorial.active) {
    if (tutorialAction.dataset.action === "continue") {
      advanceTutorialStep(scene.tutorial);
    } else {
      scene.tutorial.active = false;
    }
  } else {
    scene.tutorial = createTutorialState(true);
  }
  updateGuidedObjective();
});
colorShiftButton.addEventListener("click", shiftPlayerColor);
jumpButton.addEventListener("click", jumpPlayer);

document.querySelectorAll("[data-direction]").forEach((button) => {
  const direction = Number(button.dataset.direction);
  button.addEventListener("pointerdown", (event) => {
    if (!scene.playing) {
      return;
    }
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    touchDirections.add(direction);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
    button.addEventListener(eventName, () => touchDirections.delete(direction));
  });
});

window.addEventListener("keydown", (event) => {
  if (!scene.playing) {
    return;
  }

  const key = event.key.toLowerCase();
  if (scene.stageComplete || scene.stageFailed) {
    if (key === "r" && !event.repeat) {
      event.preventDefault();
      restartCurrentLevel();
    }
    return;
  }
  if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "c"].includes(key)) {
    event.preventDefault();
  }
  if ((key === " " || key === "arrowup") && !event.repeat) {
    jumpPlayer();
  } else if (key === "c" && !event.repeat) {
    shiftPlayerColor();
  } else {
    pressedKeys.add(key);
  }
});

window.addEventListener("keyup", (event) => {
  pressedKeys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  pressedKeys.clear();
  touchDirections.clear();
});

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
  if (soundEnabled && scene.playing) {
    startJungleMusic();
  } else if (!soundEnabled) {
    stopJungleMusic();
  }
  updateAudioMix();
  playTone(520);
});

volumeControl.addEventListener("input", () => {
  volume = Number(volumeControl.value) / 100;
  updateAudioMix();
  if (volume <= 0) {
    stopJungleMusic();
  } else if (scene.playing && soundEnabled) {
    startJungleMusic();
  }
});

initializeLevelSelectionFromUrl();
window.addEventListener("resize", resizeCanvas);
document.addEventListener("visibilitychange", handleVisibilityChange);
resizeCanvas();
if (!document.hidden) {
  animationFrameId = window.requestAnimationFrame(render);
}
