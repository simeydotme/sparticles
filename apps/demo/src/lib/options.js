import { writable } from "svelte/store";
import { clonePreset } from "./presets.js";

export const options = writable(clonePreset("none"));

export function patchOptions(recipe) {
  options.update((current) => {
    recipe(current);
    return current;
  });
}
