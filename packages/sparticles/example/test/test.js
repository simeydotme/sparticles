import { Pane } from "../../../../node_modules/tweakpane/dist/tweakpane.js";

let colorType = {
  type: "multi",
};

let colors = {
  color1: "rgba(255,77,109,1)",
  color2: "rgba(255,209,102,1)",
  color3: "rgba(94,234,212,1)",
  color4: "rgba(139,140,255,1)",
};

let options = {
  alphaSpeed: 3,
  alphaVariance: 8,
  color: [colors.color1, colors.color2, colors.color3, colors.color4],
  randomColorCount: 7,
  composition: "source-over",
  trails: false,
  trailOpacity: 0.08,
  bounce: false,
  count: 48,
  direction: 180,
  drift: 0,
  glow: 22,
  imageUrl: ["./blob-1.svg", "./blob-2.svg", "./blob-3.svg", "./blob-4.svg"],
  characters: ["A!", "B extra", "C", "ア", "イ", "ウ"],
  maxAlpha: 1,
  maxSize: 50,
  minAlpha: 1,
  minSize: 20,
  parallax: 0,
  parallaxBlur: 0,
  parallaxAlpha: 1,
  rotate: false,
  align: false,
  rotation: 0,
  shape: "image",
  speed: 1,
  spawnArea: 20,
  spawnLocations: [[50, 50]],
  spawnFromPoint: false,
  spawnFromCenter: false,
  staggerSpawn: 0,
  style: "both",
  twinkle: false,
  xVariance: 0,
  yVariance: 0,
  pulse: false,
  pulseDuration: 2,
  pulseInterval: 2,
  chaos: 0,
  flowField: false,
  flowAdherence: 40,
  flowDebug: false,
};

const shapes = {
  random: "random",
  circle: "circle",
  square: "square",
  triangle: "triangle",
  diamond: "diamond",
  star: "star",
  line: "line",
  image: "image",
  character: "character",
};

const styles = {
  fill: "fill",
  stroke: "stroke",
  both: "both",
};

const colorOptions = {
  single: "single",
  multi: "multi",
  random: "random",
};

const composites = [
  "source-over",
  "source-in",
  "source-out",
  "source-atop",
  "destination-over",
  "destination-in",
  "destination-out",
  "destination-atop",
  "lighter",
  "copy",
  "xor",
  "multiply",
  "screen",
  "overlay",
  "darken",
  "color-dodge",
  "color-burn",
  "hard-light",
  "soft-light",
  "difference",
  "exclusion",
  "hue",
  "saturation",
  "color",
  "luminosity",
].reduce((map, name) => {
  map[name] = name;
  return map;
}, {});

const spawnPointColors = [
  "rgba(0, 255, 140, 0.95)",
  "rgba(255, 210, 60, 0.95)",
  "rgba(80, 170, 255, 0.95)",
  "rgba(255, 90, 170, 0.95)",
  "rgba(180, 130, 255, 0.95)",
  "rgba(255, 140, 70, 0.95)",
  "rgba(80, 230, 220, 0.95)",
  "rgba(255, 255, 255, 0.9)",
];

window.updateSpawnDebugDots = function() {
  const $main = document.querySelector("main");
  const layer = document.getElementById("spawn-debug");
  if (!$main || !layer) return;

  const show = !!options.spawnFromPoint;
  layer.style.display = show ? "block" : "none";
  if (!show) return;

  const rect = $main.getBoundingClientRect();
  const locations =
    Array.isArray(options.spawnLocations) && options.spawnLocations.length
      ? options.spawnLocations
      : [[50, 50]];
  const diameter = ((Number(options.spawnArea) || 0) / 100) * rect.width;

  while (layer.children.length < locations.length) {
    const circle = document.createElement("div");
    circle.style.position = "absolute";
    circle.style.borderRadius = "50%";
    circle.style.boxSizing = "border-box";
    circle.style.transform = "translate(-50%, -50%)";
    circle.style.pointerEvents = "none";
    layer.appendChild(circle);
  }
  while (layer.children.length > locations.length) {
    layer.removeChild(layer.lastChild);
  }

  locations.forEach((loc, index) => {
    const circle = layer.children[index];
    const x = ((Number(loc[0]) || 0) / 100) * rect.width;
    const y = ((Number(loc[1]) || 0) / 100) * rect.height;
    const size = Math.max(diameter, 12);
    const color = spawnPointColors[index % spawnPointColors.length];
    circle.style.left = x + "px";
    circle.style.top = y + "px";
    circle.style.width = size + "px";
    circle.style.height = size + "px";
    circle.style.border = "1px solid " + color;
    circle.style.backgroundImage =
      "radial-gradient(circle at center, " + color + " 0 3px, transparent 4px)";
  });
};

window.ensureSpawnDebugDots = function() {
  const $main = document.querySelector("main");
  if (!$main) return;
  $main.style.position = "relative";

  if (!document.getElementById("spawn-debug")) {
    const layer = document.createElement("div");
    layer.id = "spawn-debug";
    layer.style.position = "absolute";
    layer.style.inset = "0";
    layer.style.pointerEvents = "none";
    layer.style.zIndex = "5";
    $main.appendChild(layer);
  }

  window.updateSpawnDebugDots();
};

window.addEventListener("resize", () => {
  window.updateSpawnDebugDots();
});

window.initSparticles = function() {
  var $main = document.querySelector("main");
  window.ensureSpawnDebugDots();
  window.mySparticles = new window.Sparticles($main, JSON.parse(JSON.stringify(options)));
  window.updateSpawnDebugDots();
};

window.initStats = function() {
  var stats = new window.Stats();
  document.body.appendChild(stats.dom);
  function statsDisplay() {
    stats.begin();
    stats.end();
    requestAnimationFrame(statsDisplay);
  }
  requestAnimationFrame(statsDisplay);
};

window.initGui = function() {
  const Sparticles = window.Sparticles;

  // Custom shapes still hang off the prototype, same as a one-off in app code.
  Sparticles.prototype.offScreenCanvas.wow = function(style, color, canvas) {
    const ctx = canvas.getContext("2d");
    const size = this.settings.maxSize;
    const lineSize = this.getLineSize(size);
    const glowSize = this.getGlowSize(size);
    const canvasSize = size + lineSize + glowSize;
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    this.renderGlow(ctx, color, size);
    this.renderStyle(ctx, color, lineSize, style);
    ctx.beginPath();
    ctx.ellipse(canvasSize / 2, canvasSize / 2, size / 2, size / 2, 0, 0, 360);
    this.renderColor(ctx, style);
    return canvas;
  };

  const rerender = () => {
    const current = window.mySparticles;
    if (current && current instanceof Sparticles) {
      try {
        current.destroy();
      } catch (e) {
        if (current.canvas && current.canvas.parentNode) {
          current.canvas.parentNode.removeChild(current.canvas);
        }
      }
    }
    window.initSparticles();
    window.updateSpawnDebugDots();
  };

  const spawnPoints = (Array.isArray(options.spawnLocations) && options.spawnLocations.length
    ? options.spawnLocations
    : [[50, 50]]
  ).map(loc => ({
    x: Array.isArray(loc) ? loc[0] : 50,
    y: Array.isArray(loc) ? loc[1] : 50,
  }));

  const syncSpawnLocations = () => {
    const nextLocations = spawnPoints.map(point => [
      Math.max(0, Math.min(100, point.x)),
      Math.max(0, Math.min(100, point.y)),
    ]);
    options.spawnLocations = nextLocations.length > 0 ? nextLocations : [[50, 50]];
  };

  const syncColor = () => {
    if (colorType.type === "random") {
      options.color = "random";
    } else if (colorType.type === "single") {
      options.color = colors.color1;
    } else {
      options.color = [colors.color1, colors.color2, colors.color3, colors.color4];
    }
  };

  const characterText = {
    value: Array.isArray(options.characters) ? options.characters.join(" ") : String(options.characters || ""),
  };
  const syncCharacters = () => {
    const raw = String(characterText.value || "")
      .split(/[\s,]+/)
      .filter(Boolean);
    options.characters = raw.length ? raw : ["*"];
  };

  const pane = new Pane({ title: "Sparticles" });
  const part = pane.addFolder({ title: "Particles", expanded: true });
  part.addBinding(options, "count", { min: 1, max: 500, step: 1 });
  part.addBinding(options, "shape", { options: shapes });
  const charactersBinding = part.addBinding(characterText, "value", { label: "characters" });
  part.addBinding(options, "style", { options: styles });
  part.addBinding(options, "rotate");
  part.addBinding(options, "align", { label: "align to path" });
  const bounceBinding = part.addBinding(options, "bounce");
  part.addBinding(options, "minSize", { min: 1, max: 250, step: 1 });
  part.addBinding(options, "maxSize", { min: 1, max: 250, step: 1 });

  const anim = pane.addFolder({ title: "Animation", expanded: true });
  anim.addBinding(options, "direction", { min: 0, max: 360, step: 1 });
  anim.addBinding(options, "speed", { min: 0, max: 100, step: 0.1 });
  anim.addBinding(options, "rotation", { min: 0, max: 20, step: 0.1 });
  const move = anim.addFolder({ title: "Movement", expanded: false });
  move.addBinding(options, "parallax", { min: 0, max: 100, step: 1 });
  move.addBinding(options, "drift", { min: 0, max: 20, step: 0.1 });
  move.addBinding(options, "xVariance", { min: 0, max: 20, step: 0.1 });
  move.addBinding(options, "yVariance", { min: 0, max: 20, step: 0.1 });

  const plugins = pane.addFolder({ title: "Plugins", expanded: true });
  plugins.addBinding(options, "chaos", { min: 0, max: 100, step: 1 });
  plugins.addBinding(options, "parallaxBlur", {
    label: "parallax blur",
    min: 0,
    max: 24,
    step: 1,
  });
  plugins.addBinding(options, "parallaxAlpha", {
    label: "parallax alpha",
    min: 0,
    max: 1,
    step: 0.01,
  });
  const flowBinding = plugins.addBinding(options, "flowField", { label: "flow field" });
  const adherenceBinding = plugins.addBinding(options, "flowAdherence", {
    label: "flow adherence",
    min: 0,
    max: 100,
    step: 1,
  });
  const flowDebugBinding = plugins.addBinding(options, "flowDebug", { label: "show fields" });
  const pulseBinding = plugins.addBinding(options, "pulse");
  plugins.addBinding(options, "pulseDuration", {
    label: "pulse duration",
    min: 0.4,
    max: 8,
    step: 0.1,
  });
  plugins.addBinding(options, "pulseInterval", {
    label: "pulse interval",
    min: 0,
    max: 8,
    step: 0.1,
  });

  const spawn = anim.addFolder({ title: "From point", expanded: true });
  spawn.addBinding(options, "spawnFromPoint");
  spawn.addBinding(options, "spawnArea", { min: 0, max: 90, step: 1 });
  const spawnPointsFolder = spawn.addFolder({ title: "spawn points", expanded: true });
  const addSpawnPoint = spawn.addButton({ title: "add spawn point" });
  const removeSpawnPoint = spawn.addButton({ title: "remove spawn point" });
  const pointBinding = {
    picker: "inline",
    x: { min: 0, max: 100, step: 1 },
    y: { min: 0, max: 100, step: 1 },
  };
  const mountSpawnPoints = () => {
    spawnPointsFolder.children.slice().forEach(child => child.dispose());
    spawnPoints.forEach((_, index) => {
      spawnPointsFolder.addBinding(spawnPoints, index, {
        label: "point " + (index + 1),
        ...pointBinding,
      });
    });
    addSpawnPoint.disabled = spawnPoints.length >= 8;
    removeSpawnPoint.disabled = spawnPoints.length <= 1;
  };
  const placeAnotherPoint = () => {
    const last = spawnPoints[spawnPoints.length - 1];
    let x = Math.round(last.x + 18);
    let y = last.y;
    if (x > 90) {
      x = 18;
      y = Math.min(90, Math.round(last.y + 18));
    }
    spawnPoints.push({ x: x, y: y });
  };
  addSpawnPoint.on("click", () => {
    if (spawnPoints.length >= 8) return;
    placeAnotherPoint();
    mountSpawnPoints();
    syncSpawnLocations();
    rerender();
  });
  removeSpawnPoint.on("click", () => {
    if (spawnPoints.length <= 1) return;
    spawnPoints.pop();
    mountSpawnPoints();
    syncSpawnLocations();
    rerender();
  });
  mountSpawnPoints();
  spawn.addBinding(options, "staggerSpawn", { min: 0, max: 20, step: 0.1 });

  const vis = pane.addFolder({ title: "Visual", expanded: false });
  vis.addBinding(options, "trails");
  const trailOpacityBinding = vis.addBinding(options, "trailOpacity", {
    label: "trail opacity",
    min: 0,
    max: 1,
    step: 0.01,
  });
  vis.addBinding(options, "glow", { min: 0, max: 150, step: 1 });
  vis.addBinding(options, "composition", { options: composites });
  const alpha = vis.addFolder({ title: "Alpha", expanded: false });
  alpha.addBinding(options, "twinkle");
  alpha.addBinding(options, "minAlpha", { min: -2, max: 2, step: 0.1 });
  alpha.addBinding(options, "maxAlpha", { min: -2, max: 2, step: 0.1 });
  alpha.addBinding(options, "alphaSpeed", { min: 0, max: 50, step: 1 });
  alpha.addBinding(options, "alphaVariance", { min: 0, max: 20, step: 1 });
  const color = vis.addFolder({ title: "Color", expanded: true });
  color.addBinding(colorType, "type", { options: colorOptions });
  color.addBinding(colors, "color1", { color: { alpha: true } });
  color.addBinding(colors, "color2", { color: { alpha: true } });
  color.addBinding(colors, "color3", { color: { alpha: true } });
  color.addBinding(colors, "color4", { color: { alpha: true } });

  const control = pane.addFolder({ title: "Controls", expanded: false });
  control.addButton({ title: "start" }).on("click", () => {
    if (window.mySparticles) window.mySparticles.start();
  });
  control.addButton({ title: "stop" }).on("click", () => {
    if (window.mySparticles) window.mySparticles.stop();
  });

  let applying = false;
  const syncPluginLocks = () => {
    if (!options.spawnFromPoint && options.pulse) {
      options.pulse = false;
      pulseBinding.refresh();
    }
    const flowBlocked = !!(options.spawnFromPoint || options.pulse);
    if (flowBlocked && options.flowField) {
      options.flowField = false;
      flowBinding.refresh();
    }
    if (options.flowField && options.bounce) {
      options.bounce = false;
      bounceBinding.refresh();
    }
    if ((flowBlocked || !options.flowField) && options.flowDebug) {
      options.flowDebug = false;
      flowDebugBinding.refresh();
    }
    pulseBinding.disabled = !options.spawnFromPoint;
    flowBinding.disabled = flowBlocked;
    adherenceBinding.disabled = flowBlocked;
    flowDebugBinding.disabled = flowBlocked || !options.flowField;
    bounceBinding.disabled = !!options.flowField;
    trailOpacityBinding.disabled = !options.trails;
    charactersBinding.disabled = options.shape !== "character";
  };
  pane.on("change", ev => {
    if (applying) return;
    applying = true;
    syncPluginLocks();
    applying = false;
    syncColor();
    syncCharacters();
    syncSpawnLocations();
    window.updateSpawnDebugDots();
    if (ev.last) {
      rerender();
    }
  });
  applying = true;
  syncPluginLocks();
  applying = false;
};

window.initStats();
window.initGui();
window.initSparticles();
