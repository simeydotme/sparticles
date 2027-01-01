/**
 * Sparticles v2.3.1 public option defaults (from the library `defaults`,
 * plus plugin defaults the demo exposes). Internal fields like randomColor
 * are left out. Used for delta JSON export and import hints.
 */
export const LIBRARY_DEFAULTS = {
  alphaSpeed: 10,
  alphaVariance: 1,
  align: false,
  bounce: false,
  chaos: 0,
  color: "random",
  composition: "source-over",
  count: 50,
  direction: 180,
  drift: 1,
  flowAdherence: 40,
  flowField: false,
  glow: 0,
  imageUrl: "",
  characters: [],
  maxAlpha: 1,
  maxSize: 10,
  minAlpha: 0,
  minSize: 1,
  parallax: 0,
  parallaxBlur: 0,
  parallaxAlpha: 1,
  pulse: false,
  pulseDuration: 2,
  pulseInterval: 2,
  rotate: true,
  rotation: 1,
  shape: "circle",
  speed: 10,
  spawnArea: 20,
  spawnFromPoint: false,
  spawnLocations: [[50, 50]],
  staggerSpawn: 0,
  style: "fill",
  trailOpacity: 0.08,
  trails: false,
  twinkle: false,
  xVariance: 2,
  yVariance: 2,
};

export const IMPORTABLE_OPTION_KEYS = new Set(Object.keys(LIBRARY_DEFAULTS));

const BOOL_KEYS = new Set([
  "rotate",
  "twinkle",
  "bounce",
  "spawnFromPoint",
  "align",
  "trails",
  "flowField",
  "pulse",
]);

export function deepEqual(a, b) {
  if (a === b) {
    return true;
  }
  if (a == null || b == null) {
    return a === b;
  }
  if (typeof a !== typeof b) {
    return false;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }
    for (var i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) {
        return false;
      }
    }
    return true;
  }
  if (typeof a === "object" && typeof b === "object" && a.constructor === Object && b.constructor === Object) {
    var keysA = Object.keys(a);
    var keysB = Object.keys(b);
    if (keysA.length !== keysB.length) {
      return false;
    }
    for (var k = 0; k < keysA.length; k++) {
      if (!Object.prototype.hasOwnProperty.call(b, keysA[k])) {
        return false;
      }
      if (!deepEqual(a[keysA[k]], b[keysA[k]])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

/**
 * @param {Record<string, unknown>} current
 */
export function optionsDeltaFromSparticlesDefaults(current) {
  var defaults = LIBRARY_DEFAULTS;
  /** @type {Record<string, unknown>} */
  var out = {};
  for (var key in current) {
    if (!Object.prototype.hasOwnProperty.call(current, key)) {
      continue;
    }
    if (!Object.prototype.hasOwnProperty.call(defaults, key)) {
      out[key] = current[key];
      continue;
    }
    if (!deepEqual(current[key], defaults[key])) {
      out[key] = current[key];
    }
  }
  return out;
}

/**
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} parsed
 */
export function mergeSparticlesOptionsImport(base, parsed) {
  var warnings = [];
  var next = JSON.parse(JSON.stringify(base));

  for (var key in parsed) {
    if (!Object.prototype.hasOwnProperty.call(parsed, key)) {
      continue;
    }
    if (!IMPORTABLE_OPTION_KEYS.has(key)) {
      warnings.push('Ignored unknown key "' + key + '".');
      continue;
    }
    var val = parsed[key];
    var result = validateOptionKey(key, val);
    if (result.error) {
      warnings.push(result.error);
      continue;
    }
    next[key] = result.value;
  }

  if (typeof next.color === "string") {
    next.color = [next.color];
  }

  return { options: next, warnings };
}

/**
 * @param {string} key
 * @param {unknown} val
 * @returns {{ value?: unknown, error?: string }}
 */
function validateOptionKey(key, val) {
  if (key === "spawnLocations") {
    if (!Array.isArray(val) || val.length === 0) {
      return { error: 'Skipped "spawnLocations": expected a non-empty array of [x,y] number pairs.' };
    }
    var tuples = [];
    for (var i = 0; i < val.length; i++) {
      var t = val[i];
      if (!Array.isArray(t) || t.length < 2) {
        return { error: 'Skipped "spawnLocations": each entry must be a [x, y] array of numbers (0–100).' };
      }
      var x = toNum(t[0]);
      var y = toNum(t[1]);
      if (x == null || y == null) {
        return { error: 'Skipped "spawnLocations": x and y must be numbers.' };
      }
      tuples.push([clamp100(x), clamp100(y)]);
    }
    return { value: tuples };
  }

  if (key === "color") {
    if (val === "random" || typeof val === "string") {
      return { value: val };
    }
    if (Array.isArray(val) && val.length > 0) {
      var ok = true;
      for (var c = 0; c < val.length; c++) {
        if (!(val[c] === "random" || typeof val[c] === "string")) {
          ok = false;
          break;
        }
      }
      if (ok) {
        return { value: val };
      }
    }
    return { error: 'Skipped "color": expected "random", a color string, or a non-empty array of strings / "random".' };
  }

  if (key === "shape" || key === "imageUrl") {
    if (typeof val === "string") {
      return { value: val };
    }
    if (Array.isArray(val) && val.length > 0 && val.every(function (s) { return typeof s === "string"; })) {
      return { value: val };
    }
    return { error: 'Skipped "' + key + '": expected a string or a non-empty array of strings.' };
  }

  if (key === "characters") {
    if (typeof val === "string") {
      return { value: val };
    }
    if (Array.isArray(val) && val.every(function (s) { return typeof s === "string"; })) {
      return { value: val };
    }
    return { error: 'Skipped "characters": expected a string or an array of strings.' };
  }

  if (key === "composition") {
    if (typeof val === "string") {
      return { value: val };
    }
    return { error: 'Skipped "composition": expected a string.' };
  }

  if (key === "style") {
    if (val === "fill" || val === "stroke" || val === "both") {
      return { value: val };
    }
    return { error: 'Skipped "style": expected "fill", "stroke", or "both".' };
  }

  if (BOOL_KEYS.has(key)) {
    var b = toBool(val);
    if (b == null) {
      return { error: 'Skipped "' + key + '": expected a boolean (or 0/1, true/false strings).' };
    }
    return { value: b };
  }

  var n = toNum(val);
  if (n == null) {
    return { error: 'Skipped "' + key + '": expected a number.' };
  }

  if (key === "count" && (n < 1 || n > 10000)) {
    return { error: 'Skipped "count": out of range (1–10000).' };
  }
  if (key === "spawnArea" && (n < 0 || n > 90)) {
    return { error: 'Skipped "spawnArea": out of range (0–90).' };
  }
  if (key === "staggerSpawn" && n < 0) {
    return { error: 'Skipped "staggerSpawn": must be 0 or greater (seconds).' };
  }
  if (key === "trailOpacity" && (n < 0 || n > 1)) {
    return { error: 'Skipped "trailOpacity": out of range (0–1).' };
  }
  if (key === "chaos" && (n < 0 || n > 100)) {
    return { error: 'Skipped "chaos": out of range (0–100).' };
  }
  if (key === "flowAdherence" && (n < 0 || n > 100)) {
    return { error: 'Skipped "flowAdherence": out of range (0–100).' };
  }
  if (key === "parallaxBlur" && n < 0) {
    return { error: 'Skipped "parallaxBlur": must be 0 or greater (pixels).' };
  }
  if (key === "parallaxAlpha" && (n < 0 || n > 1)) {
    return { error: 'Skipped "parallaxAlpha": out of range (0–1).' };
  }
  if ((key === "pulseDuration" || key === "pulseInterval") && n < 0) {
    return { error: 'Skipped "' + key + '": must be 0 or greater (seconds).' };
  }

  return { value: n };
}

/**
 * @param {unknown} v
 * @returns {number | null}
 */
function toNum(v) {
  if (typeof v === "number" && isFinite(v)) {
    return v;
  }
  if (typeof v === "string" && v.trim() !== "") {
    var x = parseFloat(v);
    if (isFinite(x)) {
      return x;
    }
  }
  return null;
}

/**
 * @param {unknown} v
 * @returns {boolean | null}
 */
function toBool(v) {
  if (v === true || v === false) {
    return v;
  }
  if (v === 1 || v === 0) {
    return v === 1;
  }
  if (v === "true") {
    return true;
  }
  if (v === "false") {
    return false;
  }
  return null;
}

function clamp100(n) {
  if (n < 0) {
    return 0;
  }
  if (n > 100) {
    return 100;
  }
  return n;
}

export function formatJson(obj) {
  var o = obj && typeof obj === "object" ? obj : {};
  if (Object.keys(o).length === 0) {
    return "{}\n";
  }
  return JSON.stringify(obj, null, 2)
    .replace(/\[.*\n\s*(.*),\n\s*(.*)\n.*\]/g, "[$1,$2]")
    .trim();
}
