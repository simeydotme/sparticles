import { AnimationFrame } from "./animationFrame.js";
import { clamp, randomHsl } from "./helpers.js";
import { Sparticle } from "./sparticle.js";

/**
 * Sparticles Constructor;
 * Create a <canvas>, append to the given node, and start the particle effect
 * @param {HTMLElement} [node=document.body] - element to which canvas is appended to
 * @param {Object} [options={}] - settings to use for the particle effect
 * @param {String} [options.composition=source-over] - canvas globalCompositeOperation value for particles
 * @param {Number} [options.count=50] - number of particles on the canvas simultaneously
 * @param {Number} [options.speed=10] - default velocity of every particle
 * @param {Number} [options.parallax=0] - strength of size-based speed variation 0–100 (0 = none; smaller particles slower, larger faster)
 * @param {Number} [options.direction=180] - default direction of particles in degrees (0 = ↑, 180 = ↓); ignored when spawnFromPoint is true
 * @param {Number} [options.xVariance=2] - random deviation of particles on x-axis from default direction
 * @param {Number} [options.yVariance=2] - random deviation of particles on y-axis from default direction
 * @param {Boolean} [options.rotate=true] - can particles rotate
 * @param {Boolean} [options.align=false] - orient particles along their path of travel; overrides rotate
 * @param {Number} [options.rotation=1] - default rotational speed for every particle
 * @param {Number} [options.alphaSpeed=10] - rate of change in alpha over time
 * @param {Number} [options.alphaVariance=1] - random deviation of alpha change
 * @param {Number} [options.minAlpha=0] - minumum alpha value of every particle
 * @param {Number} [options.maxAlpha=1] - maximum alpha value of every particle
 * @param {Number} [options.minSize=1] - minimum size of every particle
 * @param {Number} [options.maxSize=10] - maximum size of every particle
 * @param {Boolean} [options.bounce=false] - should the particles bounce off edge of canvas
 * @param {Number} [options.drift=1] - side-to-side drift perpendicular to each particle's direction of travel (when speed > 0)
 * @param {Number} [options.glow=0] - the glow effect size of each particle
 * @param {Boolean} [options.twinkle=false] - particles to exhibit an alternative alpha transition as "twinkling"
 * @param {String} [options.style=fill] - fill style of particles (one of; "fill", "stroke" or "both")
 * @param {(String|String[])} [options.shape=circle] - shape of particles (any of; circle, square, triangle, diamond, line, image, character) or "random"
 * @param {(String|String[])} [options.imageUrl=] - if shape is "image", define an image url (can be data-uri, must be square (1:1 ratio))
 * @param {(String|String[])} [options.characters=] - if shape is "character", glyphs to draw; each item keeps only its first character
 * @param {(String|String[])} [options.color=random] - css color as string, or array of color strings (can also be "random")
 * @param {Function} [options.randomColor=randomHsl(index,total)] - a custom function for setting the random colors when color="random"
 * @param {Number} [options.randomColorCount=3] - the number of random colors to generate when color is "random"
 * @param {Boolean} [options.spawnFromPoint=false] - when true, particles spawn in configured locations and move radially outward (direction ignored)
 * @param {Boolean} [options.spawnFromCenter=false] - alias of spawnFromPoint
 * @param {Number} [options.spawnArea=20] - spawn circle diameter as % of canvas width (0–90), when spawnFromPoint is true
 * @param {Number[][]} [options.spawnLocations=[[50,50]]] - array of [x,y] spawn origins as percentages of width/height (each clamped 0..100), when spawnFromPoint is true
 * @param {Number} [options.staggerSpawn=0] - when >0 and spawnFromPoint, linearly staggers initial spawns over this many seconds (0 = all spawn together)
 * @param {Number} [width] - the width of the canvas element
 * @param {Number} [height=width] - the height of the canvas element
 * @returns {Object} - reference to a new Sparticles instance
 */
const Sparticles = function(node, options, width, height) {
  if (arguments.length >= 1 && !(arguments[0] instanceof HTMLElement)) {
    options = arguments[0];
    width = arguments[1];
    height = arguments[2];
    node = undefined;
  }
  if (width && !height) {
    height = width;
  }
  const defaults = {
    alphaSpeed: 10,
    alphaVariance: 1,
    bounce: false,
    color: "random",
    randomColor: randomHsl,
    randomColorCount: 3,
    composition: "source-over",
    trails: false,
    trailOpacity: 0.08,
    count: 50,
    direction: 180,
    drift: 1,
    glow: 0,
    imageUrl: "",
    characters: [],
    maxAlpha: 1,
    maxSize: 10,
    minAlpha: 0,
    minSize: 1,
    align: false,
    parallax: 0,
    rotate: true,
    spawnArea: 20,
    spawnLocations: [[50, 50]],
    spawnFromPoint: false,
    spawnFromCenter: false,
    staggerSpawn: 0,
    rotation: 1,
    shape: "circle",
    speed: 10,
    style: "fill",
    twinkle: false,
    xVariance: 2,
    yVariance: 2,
  };
  this.el = node || document.body;
  this.settings = { ...defaults, ...options };
  const hasExplicitSpawnFromPoint =
    options && Object.prototype.hasOwnProperty.call(options, "spawnFromPoint");
  if (!hasExplicitSpawnFromPoint) {
    this.settings.spawnFromPoint = !!this.settings.spawnFromCenter;
  }
  // keep the legacy alias synced for compatibility and introspection
  this.settings.spawnFromCenter = this.settings.spawnFromPoint;
  this.resizable = !width && !height;
  this.width = this.resizable ? this.el.clientWidth : width;
  this.height = this.resizable ? this.el.clientHeight : height;
  this.time = 0;

  /**
   * initialise the sparticles instance
   * @returns {Object} - reference to the Sparticles instance
   */
  this.init = function() {
    this.modules = null;
    this.stamping = false;
    this.spriting = false;
    this.sortBySize = false;
    this.bindModules();
    this.sparticles = [];
    this.colors = this.getColorArray();
    this.shapes = this.getShapeArray();
    this.styles = this.getStyleArray();
    this.imageUrls = this.getImageArray();
    this.characters = this.getCharacterArray();
    this.setupMainCanvas();
    this.setupOffscreenCanvasses(() => {
      // Sharp sprites exist now. Plugins prepare pictures from them before
      // the first particle is placed, and again when a late image load fires this.
      if (this.modules) {
        for (let i = 0; i < this.modules.length; i++) {
          if (this.modules[i].prerender) {
            this.modules[i].prerender(this);
          }
        }
      }
      this.createSparticles();
      this.start();
    });
    // defer to the default "handleEvent" handler
    // https://developer.mozilla.org/en-US/docs/Web/API/EventListener/handleEvent
    window.addEventListener("resize", this);
    return this;
  };

  /**
   * handle event for screen resize;
   * debounce a canvas resize,
   * reset the particles
   */
  this.handleEvent = function(event) {
    if (event.type === "resize") {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        if (this.resizable) {
          this.width = this.el.clientWidth;
          this.height = this.el.clientHeight;
          this.setCanvasSize();
          if (this.modules) {
            for (let i = 0; i < this.modules.length; i++) {
              if (this.modules[i].resize) {
                this.modules[i].resize(this);
              }
            }
          }
          this.resetSparticles();
        }
      }, 200);
    }
  };

  /**
   * start/resume the sparticles animation
   * @returns {Object} - the Sparticle instance (for chaining)
   */
  this.start = function() {
    const me = this;
    if (!this.loop) {
      this.loop = new AnimationFrame(t => {
        me.drawFrame(t);
      });
    }
    this.loop.start();
    return this;
  };

  /**
   * stop/pause the sparticles animation
   * @returns {Object} - the Sparticle instance (for chaining)
   */
  this.stop = function() {
    this.loop.stop();
    return this;
  };

  /**
   * destroy the current instance and free up some memory
   * @returns {Object} - the Sparticle instance (for chaining)
   */
  this.destroy = function() {
    // stop the rendering and updating
    this.stop();
    // remove the canvas element from the DOM
    this.el.removeChild(this.canvas);
    // remove the resize event for this instance
    window.removeEventListener("resize", this);
    // delete all the properties from the instance
    // to free up memory
    for (const prop in this) {
      if (this.hasOwnProperty(prop)) {
        delete this[prop];
      }
    }
    return this;
  };

  /**
   * set the canvas width and height
   * @param {Number} width - the width of the canvas
   * @param {Number} height - the height of the canvas
   * @returns {Object} - the Sparticle instance (for chaining)
   */
  this.setCanvasSize = function(width, height) {
    if (width) {
      this.resizable = false;
    }
    this.width = width || this.width;
    this.height = height || this.height;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    return this;
  };

  /**
   * create an array and populate it with new Sparticle instances.
   * @returns {Array} the array of Sparticle instances
   */
  this.resetSparticles = this.createSparticles = function() {
    this.sparticles = [];
    this.time = 0;
    this.ctx.globalCompositeOperation = this.settings.composition;
    for (let i = 0; i < this.settings.count; i++) {
      this.sparticles.push(new Sparticle(this, i));
    }
    this.sort();
    return this.sparticles;
  };

  /**
   * Paint smaller particles first so they sit behind larger ones.
   * `parallax` asks for this. A plugin can too, by setting `sortBySize`.
   */
  this.sort = function() {
    if (this.settings.parallax || this.sortBySize) {
      this.sparticles.sort((a, b) => a.size - b.size);
    }
  };

  // initialise the sparticles, and return the instance.
  return this.init();
};

/**
 * convert the input color to an array if it isn't already
 * @returns {Array} - array of colors for use in rendering
 */
Sparticles.prototype.getColorArray = function() {
  let colors = Array.isArray(this.settings.color) ? this.settings.color : [this.settings.color];
  const isRandom = colors.some(c => c === "random");

  if (isRandom) {
    for (let i = 0; i < this.settings.randomColorCount; i++) {
      colors[i] = this.settings.randomColor(i, this.settings.randomColorCount);
    }
  }

  return colors;
};

/**
 * convert the input shape to an array if it isn't already
 * @returns {Array} - array of shapes for use in rendering
 */
Sparticles.prototype.getShapeArray = function() {
  let shapes = Array.isArray(this.settings.shape) ? this.settings.shape : [this.settings.shape];
  const isRandom = shapes.some(c => c === "random");

  if (isRandom) {
    shapes = ["square", "circle", "triangle"];
  }

  return shapes;
};

/**
 * convert the imageUrl option to an array if it isn't already
 * @returns {Array} - array of image urls for use in rendering
 */
Sparticles.prototype.getImageArray = function() {
  return Array.isArray(this.settings.imageUrl) ? this.settings.imageUrl : [this.settings.imageUrl];
};

/**
 * keep the first character of each item, drop blanks and repeats
 * @returns {Array} - array of single characters for use in rendering
 */
Sparticles.prototype.getCharacterArray = function() {
  const source = this.settings.characters;
  const raw = Array.isArray(source) ? source : source == null || source === "" ? [] : [source];
  const characters = [];
  for (let i = 0; i < raw.length; i++) {
    const text = String(raw[i] == null ? "" : raw[i]).trim();
    if (!text) {
      continue;
    }
    const character = Array.from(text)[0];
    if (character && characters.indexOf(character) === -1) {
      characters.push(character);
    }
  }
  return characters.length ? characters : ["*"];
};

/**
 * convert the input style to an array
 * @returns {Array} - array of styles for use in rendering
 */
Sparticles.prototype.getStyleArray = function() {
  let styles = this.settings.style;
  if (styles !== "fill" && styles !== "stroke") {
    styles = ["fill", "stroke"];
  } else {
    styles = [styles];
  }
  return styles;
};

/**
 * set up the canvas and bind to a property for
 * access later on, append it to the DOM
 * @returns {HTMLCanvasElement} - the canvas element which was appended to DOM
 */
Sparticles.prototype.setupMainCanvas = function() {
  this.canvas = document.createElement("canvas");
  this.canvas.setAttribute("class", "sparticles");
  this.ctx = this.canvas.getContext("2d");
  this.setCanvasSize();
  this.el.appendChild(this.canvas);
  return this.canvas;
};

/**
 * create a new offscreen canvas element for each color & shape
 * combination, so that we can reference it later during render
 * (huge performance gains here)
 * @param {Function} [callback] - function to execute after image loads
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.setupOffscreenCanvasses = function(callback) {
  const colors = this.colors.filter((item, index) => this.colors.indexOf(item) === index);
  const shapes = this.shapes.filter((item, index) => this.shapes.indexOf(item) === index);
  const styles = this.styles.filter((item, index) => this.styles.indexOf(item) === index);
  const imageUrls = this.imageUrls.filter((item, index) => this.imageUrls.indexOf(item) === index);
  const characters = this.characters.filter(
    (item, index) => this.characters.indexOf(item) === index
  );
  const imageCount = colors.length * imageUrls.length;
  const canvasCount = colors.length * shapes.length * styles.length;
  let imagesLoaded = 0;
  let canvassesCreated = 0;

  this.canvasses = this.canvasses || {};

  colors.forEach(color => {
    this.canvasses[color] = this.canvasses[color] || {};

    shapes.forEach(shape => {
      this.canvasses[color][shape] = this.canvasses[color][shape] || {};

      if (shape === "image") {
        imageUrls.forEach((imageUrl, i) => {
          let image = new Image();
          const imageCanvas = document.createElement("canvas");
          this.canvasses[color][shape][imageUrl] = imageCanvas;

          image.onload = () => {
            imagesLoaded++;
            this.drawOffscreenCanvasForImage(image, color, imageCanvas);
            if (callback && imagesLoaded === imageCount) {
              callback();
            }
          };

          image.onerror = () => {
            console.error("failed to load source image: ", imageUrl);
          };

          image.src = imageUrl;
        });
      } else if (shape === "character") {
        characters.forEach(character => {
          const canvas = document.createElement("canvas");
          this.canvasses[color][shape][character] = canvas;
          this.drawOffscreenCanvasForCharacter(character, color, canvas);
        });
      } else {
        styles.forEach(style => {
          const canvas = document.createElement("canvas");
          this.canvasses[color][shape][style] = canvas;
          canvassesCreated++;

          this.drawOffscreenCanvas(shape, style, color, canvas);

          if (callback && canvassesCreated === canvasCount) {
            callback();
          }
        });
      }
    });
  });

  if (callback && shapes.indexOf("character") !== -1 && shapes.indexOf("image") === -1) {
    const builtinShapes = shapes.filter(shape => shape !== "character");
    const builtinCount = colors.length * builtinShapes.length * styles.length;
    if (canvassesCreated === builtinCount) {
      callback();
    }
  }
};

/**
 * return the size of the glow effect (shadowBlur) for each particle
 * @param {Number} size - the size of the particle
 * @returns {Number} - the size of the glow/shadow
 */
Sparticles.prototype.getGlowSize = function(size) {
  return this.settings.glow;
};

/**
 * return the outline or stroke size of each particle
 * @param {Number} size - the size of the particle
 * @returns {Number} - the size of the outline/stroke
 */
Sparticles.prototype.getLineSize = function(size) {
  return clamp(size / 20, 1, 5);
};

/**
 * return the offscreenCanvas size to generate for
 * @returns {Number} - the maxSize of the offscreen canvas
 */
Sparticles.prototype.getOffscreenCanvasSize = function() {
  return clamp(this.settings.maxSize, this.settings.minSize, this.settings.maxSize);
};

/**
 * set the fill/stroke style (color & width) for each particle's offscreen canvas
 * @param {CanvasRenderingContext2D} ctx - the canvas context
 * @param {String} color - the color to fill/stroke with
 * @param {Number} lineSize - size/thickness of the stroke
 * @param {String} style - style (either "fill" or "stroke")
 */
Sparticles.prototype.renderStyle = function(ctx, color, lineSize, style) {
  if (style === "fill") {
    ctx.fillStyle = color;
  } else {
    ctx.lineWidth = lineSize;
    ctx.strokeStyle = color;
  }
};

/**
 * set the shadowBlur (glow effect) for each particle's offscreen canvas
 * @param {CanvasRenderingContext2D} ctx - the canvas context
 * @param {String} color - the color to fill/stroke with
 * @param {Number} size - size of the shadow/glow
 */
Sparticles.prototype.renderGlow = function(ctx, color, size) {
  const glowSize = this.getGlowSize(size) / 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = glowSize;
};

/**
 * fill or stroke each particle's offscreen canvas depending on the given setting
 * @param {CanvasRenderingContext2D} ctx - the canvas context
 * @param {String} style - style (either "fill" or "stroke")
 */
Sparticles.prototype.renderColor = function(ctx, style, path) {
  if (style === "fill") {
    if (path) {
      ctx.fill(path);
    } else {
      ctx.fill();
    }
  } else {
    if (path) {
      ctx.stroke(path);
    } else {
      ctx.stroke();
    }
  }
};

/**
 * pass-through the needed parameters to the offscreen canvas
 * draw function associated with the given shape
 * @param {String} shape -  shape of the canvas to draw (eg: "circle")
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.drawOffscreenCanvas = function(shape, style, color, canvas) {
  return this.offScreenCanvas[shape].call(this, style, color, canvas);
};

/**
 * object of shapes to draw
 */
Sparticles.prototype.offScreenCanvas = {};

/**
 * create, setup and render an offscreen canvas for a
 * Circle Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.circle = function(style, color, canvas) {
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize();
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const shapeSize = style === "stroke" ? size - lineSize : size;
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  this.renderGlow(ctx, color, size);
  this.renderStyle(ctx, color, lineSize, style);
  ctx.beginPath();
  ctx.ellipse(canvasSize / 2, canvasSize / 2, shapeSize / 2, shapeSize / 2, 0, 0, 360);
  this.renderColor(ctx, style);
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Square Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.square = function(style, color, canvas) {
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize();
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const shapeSize = style === "stroke" ? size - lineSize : size;
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  this.renderGlow(ctx, color, size);
  this.renderStyle(ctx, color, lineSize, style);
  ctx.beginPath();
  ctx.rect(canvasSize / 2 - shapeSize / 2, canvasSize / 2 - shapeSize / 2, shapeSize, shapeSize);
  this.renderColor(ctx, style);
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Line/Curve Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.line = function(style, color, canvas) {
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize() * 1.5;
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const startx = canvasSize / 2;
  const starty = canvasSize / 2 - size / 2;
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  this.renderGlow(ctx, color, size);
  ctx.lineWidth = lineSize;
  ctx.strokeStyle = color;
  ctx.beginPath();
  // Top to bottom, so `align` (which treats sprites as pointing up) lays the
  // line along the direction of travel. A corner-to-corner line sat at 45°.
  ctx.moveTo(startx, starty);
  ctx.lineTo(startx, starty + size);
  ctx.stroke();
  ctx.closePath();
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Triangle Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.triangle = function(style, color, canvas) {
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize();
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const shapeSize = style === "stroke" ? size - lineSize : size;
  const height = shapeSize * (Math.sqrt(3) / 2);
  const startx = canvasSize / 2;
  const starty = canvasSize / 2 - shapeSize / 2;
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  this.renderGlow(ctx, color, size);
  this.renderStyle(ctx, color, lineSize, style);
  ctx.beginPath();
  ctx.moveTo(startx, starty);
  ctx.lineTo(startx - shapeSize / 2, starty + height);
  ctx.lineTo(startx + shapeSize / 2, starty + height);
  ctx.closePath();
  this.renderColor(ctx, style);
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Diamond Sparkle Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.diamond = function(style, color, canvas) {
  const pathSize = 100;
  const path = new Path2D(
    "M43,83.74,48.63,99a1.46,1.46,0,0,0,2.74,0L57,83.74A45.09,45.09,0,0,1,83.74,57L99,51.37a1.46,1.46,0,0,0,0-2.74L83.74,43A45.11,45.11,0,0,1,57,16.26L51.37,1a1.46,1.46,0,0,0-2.74,0L43,16.26A45.11,45.11,0,0,1,16.26,43L1,48.63a1.46,1.46,0,0,0,0,2.74L16.26,57A45.09,45.09,0,0,1,43,83.74Z"
  );
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize();
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const scale = canvasSize / ((pathSize + glowSize) * 1.1);
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  this.renderGlow(ctx, color, size);
  this.renderStyle(ctx, color, lineSize / scale, style);
  ctx.scale(scale, scale);
  ctx.translate(pathSize * 0.05 + glowSize * 0.5, pathSize * 0.05 + glowSize * 0.5);
  this.renderColor(ctx, style, path);
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Star Particle of the given color
 * @param {String} style -  style (either "fill" or "stroke")
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.offScreenCanvas.star = function(style, color, canvas) {
  const pathSize = 100;
  const path = new Path2D(
    "M99.86,36.45a2.94,2.94,0,0,0-2.37-2l-31-4.54L52.63,1.64a2.93,2.93,0,0,0-5.26,0L33.51,29.91l-31,4.54a3,3,0,0,0-2.37,2,3,3,0,0,0,.74,3l22.44,22L18,92.55A2.94,2.94,0,0,0,20.91,96a2.86,2.86,0,0,0,1.36-.34L50,81,77.73,95.66a2.91,2.91,0,0,0,3.08-.22A3,3,0,0,0,82,92.55l-5.3-31.07,22.44-22A3,3,0,0,0,99.86,36.45Z"
  );
  const ctx = canvas.getContext("2d");
  const size = this.getOffscreenCanvasSize();
  const lineSize = this.getLineSize(size);
  const glowSize = this.getGlowSize(size);
  const canvasSize = size + lineSize * 2 + glowSize;
  const scale = canvasSize / ((pathSize + glowSize) * 1.1);
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  ctx.scale(scale, scale);
  this.renderGlow(ctx, color, size);
  this.renderStyle(ctx, color, lineSize / scale, style);
  ctx.translate(pathSize * 0.05 + glowSize * 0.5, pathSize * 0.05 + glowSize * 0.5);
  this.renderColor(ctx, style, path);
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Custom Image Particle of the given color.
 * A glow, when set, is baked into this sprite once, same as the built-in shapes.
 * @param {HTMLImageElement} image - the image element that has loaded
 * @param {String} color - the color to fill/stroke with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.drawOffscreenCanvasForImage = function(image, color, canvas) {
  const size = image.width;
  const ctx = canvas.getContext("2d");
  const glow = this.getGlowSize(size);
  // Shape sprites are drawn at maxSize and then scaled to the particle.
  // Scale the halo into this image's pixels so the same `glow` reads the
  // same size on screen. Tint before the shadow: blurring the tint rect
  // would follow the image box instead of the art's alpha.
  const shapeSize = this.getOffscreenCanvasSize() || size || 1;
  const glowSize = glow && size ? glow * (size / shapeSize) : 0;
  const canvasSize = Math.ceil(size + glowSize);
  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const tinted = glowSize ? document.createElement("canvas") : canvas;
  const tctx = glowSize ? tinted.getContext("2d") : ctx;
  if (glowSize) {
    tinted.width = size;
    tinted.height = size;
  }
  tctx.drawImage(image, 0, 0, size, size, 0, 0, size, size);
  tctx.globalCompositeOperation = "source-atop";
  tctx.fillStyle = color;
  tctx.fillRect(0, 0, size, size);

  if (glowSize) {
    const offset = (canvasSize - size) / 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = glowSize / 2;
    ctx.drawImage(tinted, offset, offset);
  }
  return canvas;
};

/**
 * create, setup and render an offscreen canvas for a
 * Character Particle of the given color.
 * Drawn in the system font, then tinted and glowed like an image sprite.
 * @param {String} character - a single character to draw
 * @param {String} color - the color to fill with
 * @param {HTMLCanvasElement} canvas - the canvas element
 * @returns {HTMLCanvasElement} - the created offscreen canvas
 */
Sparticles.prototype.drawOffscreenCanvasForCharacter = function(character, color, canvas) {
  const size = this.getOffscreenCanvasSize();
  const ctx = canvas.getContext("2d");
  const glow = this.getGlowSize(size);
  const glowSize = glow && size ? glow : 0;
  const canvasSize = Math.ceil(size + glowSize);
  canvas.width = canvasSize;
  canvas.height = canvasSize;

  const glyph = glowSize ? document.createElement("canvas") : canvas;
  const gctx = glowSize ? glyph.getContext("2d") : ctx;
  if (glowSize) {
    glyph.width = size;
    glyph.height = size;
  }
  // System UI font. The sprite is baked at maxSize and scaled to the particle.
  gctx.fillStyle = color;
  gctx.font = Math.round(size * 0.82) + "px sans-serif";
  gctx.textAlign = "center";
  gctx.textBaseline = "middle";
  gctx.fillText(character, size / 2, size / 2);

  if (glowSize) {
    const offset = (canvasSize - size) / 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = glowSize / 2;
    ctx.drawImage(glyph, offset, offset);
  }
  return canvas;
};

/**
 * - progress the time since the last frame
 * - wipe the canvas, or fade it when trails are on
 * - update each sparticle,
 * - render each sparticle
 * - sort so that larger particles on top
 * @returns {Array} the array of Sparticle instances
 */
Sparticles.prototype.drawFrame = function(t) {
  if (typeof t === "number") {
    this.dt = t / 1000;
    this.time += this.dt;
  } else {
    this.dt = 0;
  }
  if (this.modules) {
    for (let i = 0; i < this.modules.length; i++) {
      if (this.modules[i].tick) {
        this.modules[i].tick(this);
      }
    }
  }
  if (this.settings.trails) {
    this.fadeForTrail();
  } else {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
  for (let i = 0; i < this.sparticles.length; i++) {
    let sparticle = this.sparticles[i];
    sparticle.update();
    if (!sparticle.dormant) {
      sparticle.render(this.canvasses);
    }
  }
  this.sort();
  if (this.modules) {
    for (let i = 0; i < this.modules.length; i++) {
      if (this.modules[i].paint) {
        this.modules[i].paint(this);
      }
    }
  }
  return this.sparticles;
};

// Half of one 8-bit step, in the filter's 0–1 alpha. round(a * keep) lands
// back on a once a * trailOpacity is under 0.5, so the pixel never reaches 0.
// Subtracting this half-step makes that floor move.
const TRAIL_ALPHA_BIAS = 0.5 / 255;
// `trailOpacity` is the fraction removed over this long. Each paint takes its
// share of that window, so 60fps and 120fps stay the same length and each
// stamp is a step fainter than the next. Applying the whole fraction at the
// end of the window holds several stamps at one alpha, and the trail rings.
const TRAIL_FADE_INTERVAL = 4 / 120;
const TRAIL_FILTER_ID = "sparticles-trail-fade";
const TRAIL_FILTER_REF = "url(#" + TRAIL_FILTER_ID + ")";

function trailFilterNode() {
  if (Sparticles._trailFilterNode) return Sparticles._trailFilterNode;
  if (typeof document === "undefined" || typeof document.createElementNS !== "function") {
    return null;
  }
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("id", "sparticles-trail-svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.style.pointerEvents = "none";
  const filter = document.createElementNS(ns, "filter");
  filter.setAttribute("id", TRAIL_FILTER_ID);
  // The default filter region is larger than the canvas and resamples it.
  filter.setAttribute("x", "0");
  filter.setAttribute("y", "0");
  filter.setAttribute("width", "100%");
  filter.setAttribute("height", "100%");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  const transfer = document.createElementNS(ns, "feComponentTransfer");
  const funcA = document.createElementNS(ns, "feFuncA");
  funcA.setAttribute("type", "linear");
  funcA.setAttribute("slope", "1");
  funcA.setAttribute("intercept", "0");
  transfer.appendChild(funcA);
  filter.appendChild(transfer);
  svg.appendChild(filter);
  const parent = document.body || document.documentElement;
  if (!parent) return null;
  parent.appendChild(svg);
  Sparticles._trailFilterNode = funcA;
  return funcA;
}

function trailFilterWorks() {
  if (Sparticles._trailFilter != null) return Sparticles._trailFilter;
  Sparticles._trailFilter = false;
  try {
    const funcA = trailFilterNode();
    if (!funcA) return false;
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    const buffer = document.createElement("canvas");
    buffer.width = 32;
    buffer.height = 32;
    const bctx = buffer.getContext("2d");
    if (!ctx || !bctx || typeof ctx.getImageData !== "function") return false;
    const paint = function(alpha) {
      const img = ctx.createImageData(32, 32);
      for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = 255;
        img.data[i + 3] = alpha;
      }
      ctx.putImageData(img, 0, 0);
    };
    const step = function() {
      bctx.clearRect(0, 0, 32, 32);
      bctx.drawImage(canvas, 0, 0);
      ctx.filter = "none";
      ctx.clearRect(0, 0, 32, 32);
      ctx.filter = TRAIL_FILTER_REF;
      ctx.drawImage(buffer, 0, 0);
      ctx.filter = "none";
      return ctx.getImageData(8, 8, 1, 1).data[3];
    };
    funcA.setAttribute("slope", "0.5");
    funcA.setAttribute("intercept", "0");
    paint(200);
    const mid = step();
    if (mid > 140 || mid < 60) return false;
    funcA.setAttribute("slope", "0.8");
    funcA.setAttribute("intercept", String(-TRAIL_ALPHA_BIAS));
    paint(2);
    if (!(step() < 2)) return false;
    Sparticles._trailFilter = true;
    return true;
  } catch (err) {
    return false;
  }
}

function applyTrailFilter(keep, intercept) {
  if (!trailFilterWorks()) return false;
  const funcA = Sparticles._trailFilterNode;
  if (!funcA) return false;
  if (funcA._spKeep !== keep || funcA._spBias !== intercept) {
    funcA._spKeep = keep;
    funcA._spBias = intercept;
    funcA.setAttribute("slope", String(keep));
    funcA.setAttribute("intercept", String(intercept));
  }
  return true;
}

function trailFadeBuffer(instance, width, height) {
  let buffer = instance._trailBuffer;
  if (!buffer) {
    buffer = instance._trailBuffer = document.createElement("canvas");
    instance._trailBufferCtx = buffer.getContext("2d");
    instance._trailBufferCtx.imageSmoothingEnabled = false;
  }
  if (buffer.width !== width || buffer.height !== height) {
    buffer.width = width;
    buffer.height = height;
  }
  const bctx = instance._trailBufferCtx;
  bctx.globalAlpha = 1;
  bctx.globalCompositeOperation = "source-over";
  bctx.filter = "none";
  bctx.clearRect(0, 0, width, height);
  bctx.drawImage(instance.canvas, 0, 0);
  return buffer;
}

/**
 * Keep the previous frame, faded, without painting a background color.
 * Only called when `trails` is on.
 *
 * `trailOpacity` is the fraction removed over `TRAIL_FADE_INTERVAL`. This
 * splits that fraction across the paints in the window. A full cut at the end
 * of the window is what left the rings: several stamps sat at one alpha, then
 * the whole streak stepped down.
 *
 * Canvas alpha is 256 steps. The per-frame cut is a `destination-out` fill,
 * which multiplies. Once a step is smaller than half a level the same value
 * comes back, so the pixel never reaches 0. That floor is about 6/255 at the
 * default 0.08, and 2/255 at 0.2, on current Chrome and Edge, including a
 * GPU-backed canvas. A plain `globalAlpha` blit does the same multiply.
 *
 * The SVG filter is the multiply plus a subtract. Half a level is accumulated
 * and applied in one pass, so the rounding moves and the floor can reach 0.
 * Composite modes cannot subtract. The filter is probed once. If a browser
 * will not apply it, the multiply still runs and the stain can remain. The
 * spare canvas is allocated only for that subtract.
 *
 * A full clear (`trailOpacity` 1) still runs every frame. No delta (a manual
 * drawFrame) counts as one whole interval, so a single call still fades.
 */
Sparticles.prototype.fadeForTrail = function() {
  const ctx = this.ctx;
  const width = this.width;
  const height = this.height;
  let fade = this.settings.trailOpacity;
  if (!(fade >= 0)) {
    fade = 0;
  } else if (fade > 1) {
    fade = 1;
  }
  const composition = this.settings.composition || "source-over";
  ctx.filter = "none";
  ctx.globalAlpha = 1;
  if (!(fade > 0)) {
    this._trailBias = 0;
    return;
  }
  if (fade >= 1) {
    this._trailBias = 0;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = composition;
    return;
  }
  const step = this.dt > 0 ? this.dt : TRAIL_FADE_INTERVAL;
  const steps = step / TRAIL_FADE_INTERVAL;
  const keep = Math.pow(1 - fade, steps);
  this._trailBias = (this._trailBias || 0) + TRAIL_ALPHA_BIAS * steps;
  let bias = 0;
  if (this._trailBias >= TRAIL_ALPHA_BIAS - 1e-8) {
    bias = this._trailBias;
    this._trailBias = 0;
  }
  let faded = false;
  if (bias > 0 && applyTrailFilter(keep, -bias)) {
    const buffer = trailFadeBuffer(this, width, height);
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    try {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.filter = TRAIL_FILTER_REF;
      ctx.drawImage(buffer, 0, 0);
      faded = true;
    } catch (err) {
      Sparticles._trailFilter = false;
      ctx.filter = "none";
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(buffer, 0, 0);
    }
    ctx.filter = "none";
    ctx.imageSmoothingEnabled = smooth;
  }
  if (!faded) {
    if (bias > 0) {
      this._trailBias += bias;
    }
    const erase = 1 - keep;
    if (erase > 0) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0," + erase.toFixed(6) + ")";
      ctx.fillRect(0, 0, width, height);
    }
  }
  ctx.filter = "none";
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = composition;
};

/**
 * Register a plugin. Idempotent by `plugin.name`.
 * Call before `new Sparticles`. With no enabled plugin, `instance.modules`
 * stays null and the frame keeps the original update path.
 *
 * Plugin shape:
 * - name {String}
 * - order {Number} lower runs first. Pulse is 0, flow field is 10, chaos is 20
 *   so the field coaxes before chaos adds a deviation, and pulse can claim a recycle.
 *   Parallax blur is 30. That number only sorts the registry; the hook is not motion.
 * - enabled(settings) -> Boolean. Checked before `defaults` are copied on.
 * - defaults {Object} copied onto settings only for keys still undefined.
 * - create(instance) once per instance.
 * - prerender(instance) once the sharp sprites exist, before particles are created.
 *   Prepare pictures here. A second call can follow a late image load.
 * - setup(particle) at the end of each particle setup, including recycles.
 * - ready(particle) at the end of init.
 * - resize(instance) after the canvas size changes, before particles are reset.
 * - tick(instance) once per frame, after `dt` and `time` advance.
 * - gate(particle) return false to skip the rest of that particle's update.
 * - alpha(particle) after the fade/twinkle has written `particle.alpha`.
 *   Scale `particle.drawAlpha`. Leave `particle.alpha` alone, or the next
 *   frame's min/max fade reads the multiplied value.
 * - influence(particle) may change `dx` / `dy` only.
 * - bounced(particle) after a bounce has reversed velocity. Chaos retargets
 *   its saved heading here, or the wander pulls the particle back into the edge.
 * - recycle(particle) return false to consume it (no edge wrap), "hold" to keep
 *   integrating off-canvas, or undefined to leave the default wrap in place.
 * - sprite(particle) return the picture to draw for this particle, or undefined
 *   to keep the shared sprite. Runs only when a bound plugin has `sprite`.
 *   `{ canvas, pad }` is drawn 1:1, with `pad` pixels of halo around the size.
 * - stamp(particle) return a CSS filter for this sprite only, or undefined to
 *   leave the draw alone. Runs only when a bound plugin has `stamp`. The filter
 *   is in screen pixels and is paid on every particle, every frame. Bake a
 *   `sprite` when the look does not change between frames. `paint` is still
 *   the debug overlay after the frame.
 * - paint(instance) after the particles are drawn. Debug overlay only.
 */
Sparticles._plugins = [];

Sparticles.use = function(plugin) {
  if (!plugin || typeof plugin.name !== "string") {
    return Sparticles;
  }
  const list = Sparticles._plugins;
  for (let i = 0; i < list.length; i++) {
    if (list[i].name === plugin.name) {
      return Sparticles;
    }
  }
  list.push(plugin);
  list.sort((a, b) => (a.order || 0) - (b.order || 0));
  return Sparticles;
};

/**
 * Turn on plugins whose `enabled` check passes.
 * Registered-but-disabled plugins stay off this instance.
 */
Sparticles.prototype.bindModules = function() {
  this.modules = null;
  this.flowing = false;
  this.stamping = false;
  this.spriting = false;
  this.sortBySize = false;
  this.pulsing = false;
  this.flowPad = 0;
  const list = Sparticles._plugins;
  if (!list || !list.length) {
    return this;
  }
  const active = [];
  for (let i = 0; i < list.length; i++) {
    const plugin = list[i];
    if (plugin.enabled && !plugin.enabled(this.settings)) {
      continue;
    }
    const defaults = plugin.defaults;
    if (defaults) {
      for (const key in defaults) {
        if (
          Object.prototype.hasOwnProperty.call(defaults, key) &&
          this.settings[key] === undefined
        ) {
          this.settings[key] = defaults[key];
        }
      }
    }
    if (typeof plugin.stamp === "function") {
      this.stamping = true;
    }
    if (typeof plugin.sprite === "function") {
      this.spriting = true;
    }
    active.push(plugin);
  }
  if (!active.length) {
    return this;
  }
  this.modules = active;
  for (let i = 0; i < active.length; i++) {
    if (active[i].create) {
      active[i].create(this);
    }
  }
  return this;
};

/**
 * Run a hook. Returns false when a handler returns false.
 */
Sparticles.prototype.hook = function(name, particle) {
  const mods = this.modules;
  for (let i = 0; i < mods.length; i++) {
    const fn = mods[i][name];
    if (fn && fn(particle) === false) {
      return false;
    }
  }
};

/**
 * First handler result other than undefined.
 * Recycle uses this so "hold" and false stay distinct.
 */
Sparticles.prototype.hookResult = function(name, particle) {
  const mods = this.modules;
  for (let i = 0; i < mods.length; i++) {
    const fn = mods[i][name];
    if (!fn) {
      continue;
    }
    const result = fn(particle);
    if (result !== undefined) {
      return result;
    }
  }
};

export default Sparticles;
