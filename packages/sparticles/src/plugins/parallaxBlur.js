import Sparticles from "sparticles";

/**
 * Blur in screen pixels for one particle size.
 * The smallest size stays sharp, the largest takes `maxBlur`, and the sizes
 * between are linear. No blur, or no gap between the two sizes, stays at 0.
 * @returns {Number}
 */
export function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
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

/**
 * Alpha multiplier for one particle size.
 * The smallest size stays at 1, the largest takes `maxAlpha`, and the sizes
 * between are linear. `1` or more, or no gap between the two sizes, stays at 1.
 * @returns {Number}
 */
export function parallaxAlphaFactor(size, minSize, maxSize, maxAlpha) {
  if (!(maxAlpha < 1) || !(maxSize - minSize > 0)) {
    return 1;
  }
  if (maxAlpha < 0) {
    maxAlpha = 0;
  }
  const t = (size - minSize) / (maxSize - minSize);
  if (t <= 0) {
    return 1;
  }
  if (t >= 1) {
    return maxAlpha;
  }
  return 1 + (maxAlpha - 1) * t;
}

/**
 * Extra pixels around a baked sprite so the halo is not cut off.
 * A canvas blur fades out over about three times its radius.
 * @returns {Number}
 */
export function blurSpritePad(radius) {
  if (!(radius > 0)) {
    return 0;
  }
  return Math.ceil(radius * 3);
}

/**
 * One sharp sprite, drawn at `size` and blurred once.
 * The padding keeps the halo. The frame later draws this picture as-is.
 * Alpha is applied when the particle is drawn, so this bake stays a picture.
 * @returns {{ canvas: HTMLCanvasElement, pad: Number }}
 */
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

function variantOf(particle) {
  if (particle.shape === "image") {
    return particle.image;
  }
  if (particle.shape === "character") {
    return particle.character;
  }
  return particle.style;
}

/**
 * One picture for every integer size of every sharp sprite.
 * `minSize` is stored sharp. Larger sizes are blurred once, by the radius
 * for that size. The frame only looks these up.
 * @returns {Object}
 */
export function bakeBlurSprites(instance) {
  const settings = instance.settings;
  const minSize = settings.minSize;
  const maxSize = settings.maxSize;
  const maxBlur = settings.parallaxBlur;
  const lo = Math.round(Math.min(minSize, maxSize));
  const hi = Math.round(Math.max(minSize, maxSize));
  const sprites = {};
  const canvasses = instance.canvasses || {};
  for (const color in canvasses) {
    if (!Object.prototype.hasOwnProperty.call(canvasses, color)) {
      continue;
    }
    const shapes = canvasses[color];
    const byColor = {};
    sprites[color] = byColor;
    for (const shape in shapes) {
      if (!Object.prototype.hasOwnProperty.call(shapes, shape)) {
        continue;
      }
      const variants = shapes[shape];
      const byShape = {};
      byColor[shape] = byShape;
      for (const variant in variants) {
        if (!Object.prototype.hasOwnProperty.call(variants, variant)) {
          continue;
        }
        const sharp = variants[variant];
        if (!sharp || !sharp.width) {
          continue;
        }
        const bySize = {};
        byShape[variant] = bySize;
        for (let size = lo; size <= hi; size++) {
          const radius = parallaxBlurRadius(size, minSize, maxSize, maxBlur);
          bySize[size] = bakeSprite(sharp, size, radius);
        }
      }
    }
  }
  return sprites;
}

function bakedSprite(particle) {
  const sprites = particle.parent && particle.parent.blurSprites;
  if (!sprites) {
    return;
  }
  const byColor = sprites[particle.color];
  if (!byColor) {
    return;
  }
  const byShape = byColor[particle.shape];
  if (!byShape) {
    return;
  }
  const bySize = byShape[variantOf(particle)];
  if (!bySize) {
    return;
  }
  return bySize[particle.size];
}

/**
 * Larger particles take more of `parallaxBlur`, and more of the fade from
 * `parallaxAlpha`. The smallest stay sharp and keep their own alpha. `parallax`
 * is the speed option. Blur pictures are prepared in `prerender` and drawn from
 * `sprite`. Alpha is multiplied on `drawAlpha` after the fade has written
 * `particle.alpha`. Smaller particles are painted behind larger ones.
 * A live `blur()` would run once per particle per frame.
 * Order 30 only sorts the registry.
 */
const parallaxBlur = {
  name: "parallaxBlur",
  order: 30,
  defaults: {
    parallaxAlpha: 1,
  },
  // Checked before defaults are copied. A missing `parallaxBlur` stays off.
  // `parallaxAlpha` is an option of this plugin, same as `pulseDuration`.
  enabled(settings) {
    return settings.parallaxBlur > 0;
  },
  create(instance) {
    instance.sortBySize = true;
  },
  prerender(instance) {
    instance.blurSprites = bakeBlurSprites(instance);
  },
  alpha(particle) {
    const settings = particle.settings;
    const maxAlpha = settings.parallaxAlpha == null ? 1 : settings.parallaxAlpha;
    if (!(maxAlpha < 1)) {
      return;
    }
    particle.drawAlpha *= parallaxAlphaFactor(
      particle.size,
      settings.minSize,
      settings.maxSize,
      maxAlpha
    );
  },
  sprite(particle) {
    return bakedSprite(particle);
  },
};

if (!Sparticles || !Sparticles.use) {
  throw new Error("Load sparticles before the parallax blur plugin.");
}

Sparticles.use(parallaxBlur);

export default parallaxBlur;
