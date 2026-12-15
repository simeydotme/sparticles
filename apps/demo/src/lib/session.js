import { get, writable } from "svelte/store";
import { BACKGROUNDS, color, showBackground } from "./backgrounds.js";
import { options } from "./options.js";
import { PRESETS, clonePreset } from "./presets.js";

export const selectedPreset = writable("none");

export function canonicalPreset(name) {
  if (!name) {
    return "";
  }
  const trimmed = String(name).replace(/_/g, " ").trim();
  if (Object.prototype.hasOwnProperty.call(PRESETS, trimmed)) {
    return trimmed;
  }
  return "";
}

/**
 * Replace the live options with a fresh copy of a preset.
 * The copy is the important part: editing the panel mutates the store,
 * and handing it the preset object itself used to overwrite that preset,
 * so Reset appeared to do nothing.
 */
export function selectPreset(name) {
  const key = canonicalPreset(name) || "none";
  selectedPreset.set(key);
  options.set(clonePreset(key));
  const bg = BACKGROUNDS[key] || BACKGROUNDS.none;
  if (bg.color) {
    color.set(bg.color);
  }
}

export function normalizeStored(saved) {
  const next = clonePreset("none");
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    return next;
  }
  const record = /** @type {Record<string, unknown>} */ (saved);
  if (
    Object.prototype.hasOwnProperty.call(record, "spawnFromCenter") &&
    !Object.prototype.hasOwnProperty.call(record, "spawnFromPoint")
  ) {
    record.spawnFromPoint = Boolean(record.spawnFromCenter);
  }
  for (const key of Object.keys(next)) {
    if (record[key] !== undefined) {
      next[key] = record[key];
    }
  }
  if (typeof next.color === "string") {
    next.color = [next.color];
  }
  if (!Array.isArray(next.color) || next.color.length === 0) {
    next.color = ["random"];
  }
  if (!Array.isArray(next.spawnLocations) || next.spawnLocations.length === 0) {
    next.spawnLocations = [[50, 50]];
  } else {
    next.spawnLocations = next.spawnLocations.map((pair) => {
      if (Array.isArray(pair) && pair.length >= 2) {
        return [Number(pair[0]) || 0, Number(pair[1]) || 0];
      }
      return [50, 50];
    });
  }
  return next;
}

export function loadSession() {
  let hashName = "";
  if (location.hash) {
    hashName = canonicalPreset(decodeURIComponent(location.hash.replace("#", "")));
    history.replaceState(null, "", location.pathname + location.search);
  }
  if (hashName) {
    selectPreset(hashName);
    return;
  }

  const savedName = canonicalPreset(localStorage.getItem("savedPreset") || "");
  const raw = localStorage.getItem("savedOptions");
  if (!savedName) {
    selectPreset("none");
  } else if (raw) {
    selectedPreset.set(savedName);
    try {
      options.set(normalizeStored(JSON.parse(raw)));
    } catch {
      selectPreset(savedName);
    }
  } else {
    selectPreset(savedName);
  }

  const savedColor = localStorage.getItem("savedColor");
  if (savedColor) {
    color.set(savedColor);
  }
  const savedPhoto = localStorage.getItem("savedShowBackground");
  if (savedPhoto === "0" || savedPhoto === "1") {
    showBackground.set(savedPhoto === "1");
  }
}

export function persistSession() {
  localStorage.setItem("savedOptions", JSON.stringify(get(options)));
  localStorage.setItem("savedPreset", get(selectedPreset));
  localStorage.setItem("savedColor", get(color));
  localStorage.setItem("savedShowBackground", get(showBackground) ? "1" : "0");
}
