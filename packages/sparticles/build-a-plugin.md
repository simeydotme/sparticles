# Let's build a plugin!

We are going to walk through building a plugin from the ground-up. We will explain the hooks and options as we need them. For the full hook list, see [PLUGINS.md](PLUGINS.md).

## The result we are aiming for

We want larger particles to blur more, and smaller ones to stay sharp. Particles closer to the camera should look out of focus. The smallest ones, farther away, stay sharp and in focus.

We will call this option `parallaxBlur`. That number is the blur in pixels on the largest size, `maxSize`. `minSize` stays sharp. Sizes in between are linear. `parallax` is the speed option. `parallaxBlur` is the focus.

## Set up a page we can reload

Clone this repo. From the repo root:

```bash
yarn
yarn build
```

`yarn build` writes `dist/`. `packages/sparticles/dist` points at that folder. The page loads `dist/`, not `src/`.

Create two files in `packages/sparticles/`, next to `dist/`. Leave the vanilla example alone. Write the plugin in `plugin-try.js`. Do not overwrite `src/plugins/parallaxBlur.js`.

`plugin-try.html`:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Parallax blur plugin</title>
  <style>
    html, body, main { height: 100%; margin: 0; background: #212027; }
  </style>
</head>
<body>
  <main></main>
  <script src="./dist/sparticles.js"></script>
  <script src="./plugin-try.js"></script>
</body>
</html>
```

Load `dist/sparticles.js` first, then `plugin-try.js`. Do not load `dist/parallax-blur.js` on this page. That file already registers the name `parallaxBlur`, and a second plugin with the same name is ignored.

`plugin-try.js`:

```js
window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

There is no plugin yet, so `parallaxBlur: 8` does nothing.

In another terminal, from the repo root:

```bash
yarn dev
```

`yarn dev` serves the repo root and opens the vanilla example. Open [http://localhost:5555/packages/sparticles/plugin-try.html](http://localhost:5555/packages/sparticles/plugin-try.html) yourself. You should see sharp particles of different sizes. Reload after each later step.

## Register a plugin object

A plugin is a plain object with a `name`. Start with that object in `plugin-try.js`:

```js
const parallaxBlur = {
  name: "parallaxBlur",
  order: 30
};
```

`order` is how Sparticles sorts plugins. [`Sparticles.use`](src/sparticles.js) stores each plugin, then sorts the list by `order`. A lower number runs first.

Authors set `order` so they can choose when their plugin runs. If another plugin changes velocity, recycle, or the picture your plugin reads, your plugin may need to run after that change. If another plugin needs the work your plugin does, yours may need to run first.

The shipped plugins use these orders:

| order | plugin | what it does | why this order |
| --- | --- | --- | --- |
| `0` | [pulse](README.md#pulse) | emits particles in waves from a point | a particle that leaves the canvas is parked first, before another plugin recycles it |
| `10` | [flow field](README.md#flowfield) | bends particles along one shared current | the current coaxes a heading before anything wanders off it |
| `20` | [chaos](README.md#chaos) | wanders each particle around its heading | chaos runs after the flow field, so the wander is what pulls a particle off a flow line |
| `30` | [parallax blur](README.md#parallaxblur) | blurs larger particles and leaves smaller ones sharp | blur does not move particles, so `30` only places this plugin after the motion plugins |

If you plan to publish your plugin, test it with those shipped plugins. A page can load more than one, and `order` is how they share the frame.

Give this plugin `order: 30` because blur does not move particles. The number does not change the blur.

Register the object before `new Sparticles`. The instance can then see it when it starts. A second `Sparticles.use` with the same name does nothing. Keep `plugin-try.js` a plain script, with no `import` and no `export`.

Replace `plugin-try.js` with:

```js
const parallaxBlur = {
  name: "parallaxBlur",
  order: 30
};

Sparticles.use(parallaxBlur);

window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

Reload. You should still see sharp particles. The plugin is registered and does nothing yet. In the console, `window.particles.modules` should be an array with your plugin. A plugin with no `enabled` method joins every instance.

## Keep it off until we ask for blur

A page that never sets `parallaxBlur` should pay nothing for this plugin. Add `enabled` so a loaded file stays off that instance:

```js
enabled(settings) {
  return settings.parallaxBlur > 0;
}
```

[`bindModules`](src/sparticles.js) calls `enabled(settings)` first. If that returns false, the plugin stays off this instance, and `defaults` are never copied. This plugin has no `defaults` object. A missing `parallaxBlur` stays missing, and `enabled` leaves the plugin off. When no plugin is enabled, `instance.modules` stays `null` and the frame keeps the original update path.

Add `enabled` to the plugin object, then replace `plugin-try.js` with:

```js
const parallaxBlur = {
  name: "parallaxBlur",
  order: 30,
  enabled(settings) {
    return settings.parallaxBlur > 0;
  }
};

Sparticles.use(parallaxBlur);

window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

Reload. You should still see sharp particles. `enabled` only decides whether the plugin joins.

1. In `plugin-try.js`, set `parallaxBlur` to `0` and reload.
2. In the console, run `window.particles.modules`. You should see `null`.
3. Set `parallaxBlur` back to `8` and reload. `window.particles.modules` should be an array again. The particles stay sharp until a later step draws.

## Map each size to a blur radius

We need a radius in pixels for each size. `minSize` stays at `0`. `maxSize` takes the full `parallaxBlur`. Sizes in between are linear. If `minSize` and `maxSize` are the same number, every particle stays sharp.

Add this function above the plugin object. [`parallaxBlurRadius`](src/plugins/parallaxBlur.js) is the shipped copy.

```js
function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
  if (!(maxBlur > 0) || !(maxSize - minSize > 0)) {
    return 0;
  }
  const t = (size - minSize) / (maxSize - minSize);
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return maxBlur;
  }
  return maxBlur * t;
}
```

Particle sizes are integers. Later, one picture per integer size is enough.

Replace `plugin-try.js` with:

```js
function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
  if (!(maxBlur > 0) || !(maxSize - minSize > 0)) {
    return 0;
  }
  const t = (size - minSize) / (maxSize - minSize);
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return maxBlur;
  }
  return maxBlur * t;
}

const parallaxBlur = {
  name: "parallaxBlur",
  order: 30,
  enabled(settings) {
    return settings.parallaxBlur > 0;
  }
};

Sparticles.use(parallaxBlur);

window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

Reload. You should still see sharp particles. In the console:

```js
parallaxBlurRadius(2, 2, 10, 8)
parallaxBlurRadius(6, 2, 10, 8)
parallaxBlurRadius(10, 2, 10, 8)
parallaxBlurRadius(5, 5, 5, 8)
```

You should see `0`, then `4`, then `8`, then `0`. Size 6 sits halfway from 2 to 10, so the blur is half of 8.

## The hook that looks right

When we get to drawing, [`stamp`](src/sparticles.js) is the hook that seems to match. It can return a CSS filter for the particle being drawn. Add it to the plugin object:

```js
stamp(particle) {
  const radius = parallaxBlurRadius(
    particle.size,
    particle.settings.minSize,
    particle.settings.maxSize,
    particle.settings.parallaxBlur
  );
  if (radius <= 0) {
    return;
  }
  return "blur(" + radius + "px)";
}
```

Add that `stamp` method to the plugin object in `plugin-try.js`. Keep the radius helper, `enabled`, `Sparticles.use`, and the constructor.

Reload. You should see larger particles blur and smaller ones stay sharp. The look can appear right. That is why this path is tempting.

The filter still runs for every particle, on every frame. Cost grows with particle count and frame rate. The stamp draw also paints the sprite into the particle's size box, so the blur halo can clip to a hard square.

`stamp` stays in the library. It is the right hook when a filter changes every frame. Keep the particle count small if you use it that way. For a look that stays the same from frame to frame, prepare one picture per size and draw that picture.

Remove `stamp` before the next step. Leave the radius helper and `enabled` in place. Reload. You should see sharp particles again.

## Prepare the pictures in prerender

Our first thought is `create`. It runs when the plugin joins the instance, and that is too early: the sharp sprites are not drawn yet. [`prerender`](src/sparticles.js) runs once those sprites exist, before any particle is placed. A late image load fires it again.

Add the helpers that prepare one picture. [`blurSpritePad`](src/plugins/parallaxBlur.js) adds `ceil(radius * 3)` pixels so the halo is not cut off. [`bakeSprite`](src/plugins/parallaxBlur.js) draws the sharp sprite at that size and blurs once. A radius of `0` stores a sharp picture with pad `0`.

```js
function blurSpritePad(radius) {
  if (!(radius > 0)) {
    return 0;
  }
  return Math.ceil(radius * 3);
}

function bakeSprite(sharp, size, radius) {
  const pad = blurSpritePad(radius);
  const canvas = document.createElement("canvas");
  const edge = size + pad * 2;
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (radius > 0) {
    ctx.filter = "blur(" + radius + "px)";
  }
  ctx.drawImage(sharp, 0, 0, sharp.width, sharp.height, pad, pad, size, size);
  return { canvas: canvas, pad: pad };
}
```

The core keeps its sharp pictures on `instance.canvasses`, keyed by color, then shape, then style or image. Walk that tree, and bake one picture per integer size. The shipped [`bakeBlurSprites`](src/plugins/parallaxBlur.js) also skips inherited keys and a sprite that has not loaded. A simplified loop is enough for the default shapes:

```js
function bakeBlurSprites(instance) {
  const settings = instance.settings;
  const minSize = settings.minSize;
  const maxSize = settings.maxSize;
  const maxBlur = settings.parallaxBlur;
  const lo = Math.round(Math.min(minSize, maxSize));
  const hi = Math.round(Math.max(minSize, maxSize));
  const sprites = {};
  const canvasses = instance.canvasses || {};
  for (const color in canvasses) {
    sprites[color] = {};
    for (const shape in canvasses[color]) {
      sprites[color][shape] = {};
      for (const variant in canvasses[color][shape]) {
        const sharp = canvasses[color][shape][variant];
        const bySize = {};
        for (let size = lo; size <= hi; size++) {
          const radius = parallaxBlurRadius(size, minSize, maxSize, maxBlur);
          bySize[size] = bakeSprite(sharp, size, radius);
        }
        sprites[color][shape][variant] = bySize;
      }
    }
  }
  return sprites;
}
```

A wide gap between `minSize` and `maxSize` means more pictures, and more memory, at the start. The frame does not get heavier.

Add `prerender` to the plugin object:

```js
prerender(instance) {
  instance.blurSprites = bakeBlurSprites(instance);
}
```

Replace `plugin-try.js` with:

```js
function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
  if (!(maxBlur > 0) || !(maxSize - minSize > 0)) {
    return 0;
  }
  const t = (size - minSize) / (maxSize - minSize);
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return maxBlur;
  }
  return maxBlur * t;
}

function blurSpritePad(radius) {
  if (!(radius > 0)) {
    return 0;
  }
  return Math.ceil(radius * 3);
}

function bakeSprite(sharp, size, radius) {
  const pad = blurSpritePad(radius);
  const canvas = document.createElement("canvas");
  const edge = size + pad * 2;
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (radius > 0) {
    ctx.filter = "blur(" + radius + "px)";
  }
  ctx.drawImage(sharp, 0, 0, sharp.width, sharp.height, pad, pad, size, size);
  return { canvas: canvas, pad: pad };
}

function bakeBlurSprites(instance) {
  const settings = instance.settings;
  const minSize = settings.minSize;
  const maxSize = settings.maxSize;
  const maxBlur = settings.parallaxBlur;
  const lo = Math.round(Math.min(minSize, maxSize));
  const hi = Math.round(Math.max(minSize, maxSize));
  const sprites = {};
  const canvasses = instance.canvasses || {};
  for (const color in canvasses) {
    sprites[color] = {};
    for (const shape in canvasses[color]) {
      sprites[color][shape] = {};
      for (const variant in canvasses[color][shape]) {
        const sharp = canvasses[color][shape][variant];
        const bySize = {};
        for (let size = lo; size <= hi; size++) {
          const radius = parallaxBlurRadius(size, minSize, maxSize, maxBlur);
          bySize[size] = bakeSprite(sharp, size, radius);
        }
        sprites[color][shape][variant] = bySize;
      }
    }
  }
  return sprites;
}

const parallaxBlur = {
  name: "parallaxBlur",
  order: 30,
  enabled(settings) {
    return settings.parallaxBlur > 0;
  },
  prerender(instance) {
    instance.blurSprites = bakeBlurSprites(instance);
  }
};

Sparticles.use(parallaxBlur);

window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

Reload. You should still see sharp particles. `prerender` stored the pictures. The frame still draws the shared sharp sprites until `sprite` returns a picture. In the console, `window.particles.blurSprites` should hold a nested object. Open one color, then one shape, then one style. The keys should run from `2` to `10`.

## Hand back a picture from sprite

Each frame, the core asks the plugin for the picture to draw. [`sprite`](src/sparticles.js) returns `{ canvas, pad }`, or `undefined` to keep the shared sprite. Image shapes are keyed by the image. The rest are keyed by the style.

```js
function variantOf(particle) {
  return particle.shape === "image" ? particle.image : particle.style;
}

function bakedSprite(particle) {
  const sprites = particle.parent && particle.parent.blurSprites;
  if (!sprites) {
    return;
  }
  const byColor = sprites[particle.color];
  const byShape = byColor && byColor[particle.shape];
  const bySize = byShape && byShape[variantOf(particle)];
  return bySize && bySize[particle.size];
}
```

Add the hook:

```js
sprite(particle) {
  return bakedSprite(particle);
}
```

[`render`](src/sparticle.js) draws that canvas at its own size, shifted by `pad`. The picture is already as big as the particle, with the halo in the padding. Scaling it would scale the blur. The soft edge should sit outside the particle, not clip to a hard square.

`bindModules` sets `spriting` only when a bound plugin has `sprite`. With the blur off, the frame never asks for a picture.

Add `variantOf` and `bakedSprite` above the plugin object. Add `sprite` to the object. Keep the bake helpers, `prerender`, and `window.particles`. Do not replace the file with only the new functions. The finished listing in the next section includes this lookup.

Reload. You should see larger particles blurred and smaller ones sharp. Some small sharp particles may still paint in front of larger blurred ones. That is the next step.

## Paint smaller particles behind

A sharp speck should sit behind a larger soft shape. The core already sorts by size when `parallax` is on. Ask for that same order in `create`:

```js
create(instance) {
  instance.sortBySize = true;
}
```

`create` is still the wrong place to bake pictures. This flag is the job `create` can do. `parallax` is speed. `parallaxBlur` is focus.

Add `create` to the plugin object. Do not replace `plugin-try.js` with only that object. The finished file is:

```js
function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
  if (!(maxBlur > 0) || !(maxSize - minSize > 0)) {
    return 0;
  }
  const t = (size - minSize) / (maxSize - minSize);
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return maxBlur;
  }
  return maxBlur * t;
}

function blurSpritePad(radius) {
  if (!(radius > 0)) {
    return 0;
  }
  return Math.ceil(radius * 3);
}

function bakeSprite(sharp, size, radius) {
  const pad = blurSpritePad(radius);
  const canvas = document.createElement("canvas");
  const edge = size + pad * 2;
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  if (radius > 0) {
    ctx.filter = "blur(" + radius + "px)";
  }
  ctx.drawImage(sharp, 0, 0, sharp.width, sharp.height, pad, pad, size, size);
  return { canvas: canvas, pad: pad };
}

function bakeBlurSprites(instance) {
  const settings = instance.settings;
  const minSize = settings.minSize;
  const maxSize = settings.maxSize;
  const maxBlur = settings.parallaxBlur;
  const lo = Math.round(Math.min(minSize, maxSize));
  const hi = Math.round(Math.max(minSize, maxSize));
  const sprites = {};
  const canvasses = instance.canvasses || {};
  for (const color in canvasses) {
    sprites[color] = {};
    for (const shape in canvasses[color]) {
      sprites[color][shape] = {};
      for (const variant in canvasses[color][shape]) {
        const sharp = canvasses[color][shape][variant];
        const bySize = {};
        for (let size = lo; size <= hi; size++) {
          const radius = parallaxBlurRadius(size, minSize, maxSize, maxBlur);
          bySize[size] = bakeSprite(sharp, size, radius);
        }
        sprites[color][shape][variant] = bySize;
      }
    }
  }
  return sprites;
}

function variantOf(particle) {
  return particle.shape === "image" ? particle.image : particle.style;
}

function bakedSprite(particle) {
  const sprites = particle.parent && particle.parent.blurSprites;
  if (!sprites) {
    return;
  }
  const byColor = sprites[particle.color];
  const byShape = byColor && byColor[particle.shape];
  const bySize = byShape && byShape[variantOf(particle)];
  return bySize && bySize[particle.size];
}

const parallaxBlur = {
  name: "parallaxBlur",
  order: 30,
  enabled(settings) {
    return settings.parallaxBlur > 0;
  },
  create(instance) {
    instance.sortBySize = true;
  },
  prerender(instance) {
    instance.blurSprites = bakeBlurSprites(instance);
  },
  sprite(particle) {
    return bakedSprite(particle);
  }
};

Sparticles.use(parallaxBlur);

window.particles = new Sparticles(document.querySelector("main"), {
  minSize: 2,
  maxSize: 10,
  count: 50,
  parallaxBlur: 8
});
```

Reload. When they overlap, smaller sharp particles should sit behind larger blurred ones.

## See the shipped plugin

The follow-along page is drawing the plugin we wrote. To try the shipped plugin, stop `yarn dev` if it is still running. Both commands use port 5555. Then, from the repo root:

```bash
yarn test
```

That opens the test page. It loads the shipped plugin, not `plugin-try.js`. In **Plugins**, move the slider labeled **parallax blur** above `0`. The slider starts at `0`, so the shipped plugin stays off until you move it.

On a page of your own, import `sparticles/parallax-blur`. That module already calls `Sparticles.use`. A second call with the same name does nothing. Load Sparticles before the plugin, or the shipped file throws.

```js
import Sparticles from "sparticles";
import "sparticles/parallax-blur";

new Sparticles(your_container_node, {
  minSize: 2,
  maxSize: 10,
  parallaxBlur: 8
});
```

On a script page, load `dist/sparticles.js` first, then `dist/parallax-blur.js`. The script build registers itself, so you do not call `Sparticles.use`. Then construct `Sparticles` with the same options.

The shipped source is [`parallaxBlur.js`](src/plugins/parallaxBlur.js). We used `enabled`, `create`, `prerender`, and `sprite`. The other hooks are in [PLUGINS.md](PLUGINS.md).
