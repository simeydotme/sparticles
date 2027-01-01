/**!
 * Sparticles - Lightweight, High Performance Particles in Canvas
 * @version 2.5.0
 * @license MPL-2.0
 * @author simeydotme <simey.me@gmail.com>
 * @website http://sparticlesjs.dev
 * @repository https://github.com/simeydotme/sparticles.git
 */

var SparticlesParallaxBlur = (function (exports, Sparticles) {
  'use strict';

  Sparticles = Sparticles && Object.prototype.hasOwnProperty.call(Sparticles, 'default') ? Sparticles['default'] : Sparticles;

  /**
   * Blur in screen pixels for one particle size.
   * The smallest size stays sharp, the largest takes `maxBlur`, and the sizes
   * between are linear. No blur, or no gap between the two sizes, stays at 0.
   * @returns {Number}
   */

  function parallaxBlurRadius(size, minSize, maxSize, maxBlur) {
    if (!(maxBlur > 0) || !(maxSize - minSize > 0)) {
      return 0;
    }

    var t = (size - minSize) / (maxSize - minSize);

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

  function parallaxAlphaFactor(size, minSize, maxSize, maxAlpha) {
    if (!(maxAlpha < 1) || !(maxSize - minSize > 0)) {
      return 1;
    }

    if (maxAlpha < 0) {
      maxAlpha = 0;
    }

    var t = (size - minSize) / (maxSize - minSize);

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

  function blurSpritePad(radius) {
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
    var pad = blurSpritePad(radius);
    var canvas = document.createElement("canvas");
    var edge = size + pad * 2;
    canvas.width = edge;
    canvas.height = edge;
    var ctx = canvas.getContext("2d");

    if (radius > 0) {
      ctx.filter = "blur(" + radius + "px)";
    }

    ctx.drawImage(sharp, 0, 0, sharp.width, sharp.height, pad, pad, size, size);
    return {
      canvas: canvas,
      pad: pad
    };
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


  function bakeBlurSprites(instance) {
    var settings = instance.settings;
    var minSize = settings.minSize;
    var maxSize = settings.maxSize;
    var maxBlur = settings.parallaxBlur;
    var lo = Math.round(Math.min(minSize, maxSize));
    var hi = Math.round(Math.max(minSize, maxSize));
    var sprites = {};
    var canvasses = instance.canvasses || {};

    for (var color in canvasses) {
      if (!Object.prototype.hasOwnProperty.call(canvasses, color)) {
        continue;
      }

      var shapes = canvasses[color];
      var byColor = {};
      sprites[color] = byColor;

      for (var shape in shapes) {
        if (!Object.prototype.hasOwnProperty.call(shapes, shape)) {
          continue;
        }

        var variants = shapes[shape];
        var byShape = {};
        byColor[shape] = byShape;

        for (var variant in variants) {
          if (!Object.prototype.hasOwnProperty.call(variants, variant)) {
            continue;
          }

          var sharp = variants[variant];

          if (!sharp || !sharp.width) {
            continue;
          }

          var bySize = {};
          byShape[variant] = bySize;

          for (var size = lo; size <= hi; size++) {
            var radius = parallaxBlurRadius(size, minSize, maxSize, maxBlur);
            bySize[size] = bakeSprite(sharp, size, radius);
          }
        }
      }
    }

    return sprites;
  }

  function bakedSprite(particle) {
    var sprites = particle.parent && particle.parent.blurSprites;

    if (!sprites) {
      return;
    }

    var byColor = sprites[particle.color];

    if (!byColor) {
      return;
    }

    var byShape = byColor[particle.shape];

    if (!byShape) {
      return;
    }

    var bySize = byShape[variantOf(particle)];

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


  var parallaxBlur = {
    name: "parallaxBlur",
    order: 30,
    defaults: {
      parallaxAlpha: 1
    },
    // Checked before defaults are copied. A missing `parallaxBlur` stays off.
    // `parallaxAlpha` is an option of this plugin, same as `pulseDuration`.
    enabled: function enabled(settings) {
      return settings.parallaxBlur > 0;
    },
    create: function create(instance) {
      instance.sortBySize = true;
    },
    prerender: function prerender(instance) {
      instance.blurSprites = bakeBlurSprites(instance);
    },
    alpha: function alpha(particle) {
      var settings = particle.settings;
      var maxAlpha = settings.parallaxAlpha == null ? 1 : settings.parallaxAlpha;

      if (!(maxAlpha < 1)) {
        return;
      }

      particle.drawAlpha *= parallaxAlphaFactor(particle.size, settings.minSize, settings.maxSize, maxAlpha);
    },
    sprite: function sprite(particle) {
      return bakedSprite(particle);
    }
  };

  if (!Sparticles || !Sparticles.use) {
    throw new Error("Load sparticles before the parallax blur plugin.");
  }

  Sparticles.use(parallaxBlur);

  exports.bakeBlurSprites = bakeBlurSprites;
  exports.blurSpritePad = blurSpritePad;
  exports.default = parallaxBlur;
  exports.parallaxAlphaFactor = parallaxAlphaFactor;
  exports.parallaxBlurRadius = parallaxBlurRadius;

  return exports;

}({}, Sparticles));
