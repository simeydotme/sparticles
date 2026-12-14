import { writable } from "svelte/store";

export const BACKGROUNDS = {
  none: {
    image: "",
    color: "#1b1f24",
  },
  "Alpine Flurry": {
    author: "Ian Schneider",
    url: "https://unsplash.com/photos/dqMxDqdhg_4",
    image: "./img/bg/snow.jpg",
  },
  "Enchanted Woods": {
    author: "Niilo Isotalo",
    url: "https://unsplash.com/photos/-BZc9Ee1qo0",
    image: "./img/bg/forest.jpg",
  },
  "Amber Fall": {
    author: "Ju On",
    url: "https://unsplash.com/photos/_zZrmWCGdsg",
    image: "./img/bg/fall.jpg",
  },
  Abyss: {
    author: "Sarah Lee",
    url: "https://unsplash.com/photos/QURU8IY-RaI",
    image: "./img/bg/abyss.jpg",
  },
  Galaxy: {
    author: "Graham Holtshausen",
    url: "https://unsplash.com/photos/fUnfEz3VLv4",
    image: "./img/bg/galaxy.jpg",
  },
  Firecracker: {
    author: "Ethan Hoover",
    url: "https://unsplash.com/photos/KkI9YpmO-mc",
    image: "./img/bg/burst.jpg",
  },
  "Comet Trails": {
    image: "",
    color: "#070b16",
  },
  "Aligned Needles": {
    image: "",
    color: "#101816",
  },
  Wander: {
    image: "",
    color: "#1c100c",
  },
  Crosscurrent: {
    image: "",
    color: "#07141c",
  },
  Heartbeat: {
    image: "",
    color: "#16080f",
  },
};

export const color = writable(BACKGROUNDS.none.color);
