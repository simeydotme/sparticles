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
  "Cracked Ice": {
    author: "Viktoriia Ananeva",
    url:
      "https://unsplash.com/photos/cracked-ice-surface-with-blue-veins-and-white-streaks-t6MymBgZoRg",
    source: "Unsplash",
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
  "Dusty Attic": {
    author: "Daniel Boberg",
    url: "https://unsplash.com/photos/a-wooden-walkway-with-a-light-at-the-end-5cW97Ityt1w",
    source: "Unsplash",
    image: "./img/bg/dusty.jpg",
    color: "#14110e",
  },
  Heartbeat: {
    author: "Ehsan Moin",
    url: "https://unsplash.com/photos/a-blurry-image-of-a-blue-and-pink-background-EXCf2r0SxMY",
    source: "Unsplash",
    image: "./img/bg/blush.jpg",
    color: "#e567a6",
  },
  Sakura: {
    author: "Spenser Sembrat",
    url:
      "https://unsplash.com/photos/a-bridge-surrounded-by-blooming-cherry-blossom-trees-86ejiD6In84",
    source: "Unsplash",
    image: "./img/bg/sakura.jpg",
    color: "#f0c8d4",
  },
  "Matrix Code": {
    author: "Andrea De Santis",
    url: "https://unsplash.com/photos/a-subway-station-with-a-set-of-stairs-MS7OpHbtHzM",
    source: "Unsplash",
    image: "./img/bg/matrix.jpg",
    color: "#192f37",
  },
};

export const color = writable(BACKGROUNDS.none.color);
export const showBackground = writable(true);
