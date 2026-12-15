import { writable } from "svelte/store";

export const BACKGROUNDS = {
  none: {
    image: "",
    color: "#1b1f24",
  },
  "Alpine Flurry": {
    author: "Ian Schneider",
    url: "https://unsplash.com/photos/dqMxDqdhg_4",
    source: "Unsplash",
    image: "./img/bg/snow.jpg",
    color: "#1c2830",
  },
  "Enchanted Woods": {
    author: "Niilo Isotalo",
    url: "https://unsplash.com/photos/-BZc9Ee1qo0",
    source: "Unsplash",
    image: "./img/bg/forest.jpg",
    color: "#0c1610",
  },
  "Amber Fall": {
    author: "Ju On",
    url: "https://unsplash.com/photos/_zZrmWCGdsg",
    source: "Unsplash",
    image: "./img/bg/fall.jpg",
    color: "#24160f",
  },
  Abyss: {
    author: "Sarah Lee",
    url: "https://unsplash.com/photos/QURU8IY-RaI",
    source: "Unsplash",
    image: "./img/bg/abyss.jpg",
    color: "#041018",
  },
  Galaxy: {
    author: "Graham Holtshausen",
    url: "https://unsplash.com/photos/fUnfEz3VLv4",
    source: "Unsplash",
    image: "./img/bg/galaxy.jpg",
    color: "#07060e",
  },
  Firecracker: {
    author: "Ethan Hoover",
    url: "https://unsplash.com/photos/KkI9YpmO-mc",
    source: "Unsplash",
    image: "./img/bg/burst.jpg",
    color: "#14080c",
  },
  "Comet Trails": {
    author: "Benjamin Voros",
    url: "https://unsplash.com/@vorosbenisop",
    source: "Unsplash",
    image: "./img/bg/night.jpg",
    color: "#070b16",
  },
  "Aligned Needles": {
    author: "W.carter",
    url: "https://commons.wikimedia.org/wiki/File:New_ice_cracking_on_stone_as_tide_goes_out_at_Govik.jpg",
    source: "Wikimedia Commons",
    license: "CC BY-SA 4.0",
    image: "./img/bg/ice.jpg",
    color: "#101820",
  },
  Murky: {
    author: "James Lee",
    url: "https://unsplash.com/photos/air-bubbles-in-green-liquid-Jo2keEVcwJw",
    source: "Unsplash",
    image: "./img/bg/murky.jpg",
    color: "#0c160c",
  },
  Crosscurrent: {
    author: "presmd",
    url: "https://commons.wikimedia.org/wiki/File:Attic,_Gresham_Estate.jpg",
    source: "Wikimedia Commons",
    license: "CC BY-SA 2.0",
    image: "./img/bg/attic.jpg",
    color: "#1a140e",
  },
  Heartbeat: {
    author: "Luke Chesser",
    url: "https://unsplash.com/photos/CxBx_J3yp9g",
    source: "Unsplash",
    image: "./img/bg/blush.jpg",
    color: "#2a1020",
  },
};

export const color = writable(BACKGROUNDS.none.color);
export const showBackground = writable(true);
