import { cartesian, clamp, radian, random, randomArray, roll, round } from "./helpers.js";

/**
 * Sparticle Constructor;
 * creates an individual particle for use in the Sparticles() class
 * @param {Object} parent - the parent Sparticles() instance this belongs to
 * @param {Number} index - index of this particle in the parent's array
 * @returns {Object} - reference to a new Sparticle instance
 */
export const Sparticle = function(parent, index) {
  if (parent) {
    this.parent = parent;
    this.canvas = parent.canvas;
    this.settings = parent.settings;
    this.colors = parent.colors;
    this.shapes = parent.shapes;
    this.images = parent.images;
    this.characters = parent.characters;
    this.styles = parent.styles;
    this.index = typeof index === "number" ? index : 0;
    this.spawnAt = 0;
    this.hasSpawned = !(this.settings.spawnFromPoint && this.settings.staggerSpawn > 0);
    this.ctx = parent.canvas.getContext("2d");
    this.setup();
    this.init();
  } else {
    console.warn("Invalid parameters given to Sparticle()", arguments);
  }
  return this;
};

/**
 * set up the particle with some random values
 * before it is initialised on the canvas
 * these values will randomize when the particle goes offscreen
 */
Sparticle.prototype.setup = function() {
  const _ = this.settings;
  this.frame = 0;
  this.frameoffset = round(random(0, 360));
  this.size = round(random(_.minSize, _.maxSize));
  this.da = this.getAlphaDelta();
  this.dx = this.getDeltaX();
  this.dy = this.getDeltaY();
  this.dd = this.getDriftDelta();
  this.dr = this.getRotationDelta();
  this.color = this.getColor();
  this.shape = this.getShape();
  this.image = this.getImage();
  this.character = this.getCharacter();
  this.style = this.getStyle();
  this.rotation = _.rotate && !_.align ? radian(random(0, 360)) : 0;
  this.driftX = 0;
  this.driftY = 0;
  this.vertical =
    (_.direction > 150 && _.direction < 210) ||
    (_.direction > 330 && _.direction < 390) ||
    (_.direction > -30 && _.direction < 30);
  this.horizontal =
    (_.direction > 60 && _.direction < 120) || (_.direction > 240 && _.direction < 300);
  if (this.parent.modules) {
    this.parent.hook("setup", this);
  }
};

/**
 * resolve this particle's spawn location tuple [x,y] from settings.spawnLocations
 * as percentages of canvas width/height. Invalid input falls back to [50,50].
 * Uses round-robin by particle index for even deterministic distribution.
 * @returns {Number[]} normalized [x,y] in range 0..100
 */
Sparticle.prototype.getSpawnLocation = function() {
  const locations = this.settings.spawnLocations;
  const tuples = Array.isArray(locations)
    ? locations.filter(item => Array.isArray(item) && item.length >= 2)
    : [];
  const normalized =
    tuples.length > 0
      ? tuples.map(tuple => [
          clamp(tuple[0] != null ? tuple[0] : 50, 0, 100),
          clamp(tuple[1] != null ? tuple[1] : 50, 0, 100),
        ])
      : [[50, 50]];
  const index = this.index % normalized.length;
  return normalized[index];
};

/**
 * set spawn position, travel angle, velocity and alpha values for spawnFromPoint mode.
 * Supports spawnArea, spawnLocations, and safe re-roll for on-canvas spawn placement.
 */
Sparticle.prototype.setSpawnFromAreaAndVelocity = function() {
  const _ = this.settings;
  const canvas = this.canvas;
  const location = this.getSpawnLocation();
  const cx = (location[0] / 100) * canvas.width;
  const cy = (location[1] / 100) * canvas.height;
  const pct = clamp(_.spawnArea != null ? _.spawnArea : 20, 0, 90);
  const diameter = (pct / 100) * canvas.width;
  const rMax = diameter / 2;
  const half = this.size / 2;
  const maxAttempts = 40;
  let attempts = 0;
  let spawnX = cx;
  let spawnY = cy;
  while (attempts < maxAttempts) {
    const angle = random(0, 2 * Math.PI);
    const r = random(0, rMax);
    spawnX = cx + r * Math.cos(angle);
    spawnY = cy + r * Math.sin(angle);
    const onCanvas =
      spawnX - half >= 0 &&
      spawnY - half >= 0 &&
      spawnX + half <= canvas.width &&
      spawnY + half <= canvas.height;
    if (onCanvas) {
      break;
    }
    attempts += 1;
  }
  if (attempts >= maxAttempts) {
    // fallback to spawner center (clamped) if no valid point found quickly
    spawnX = clamp(cx, half, Math.max(half, canvas.width - half));
    spawnY = clamp(cy, half, Math.max(half, canvas.height - half));
  }
  this.px = spawnX - half;
  this.py = spawnY - half;
  this.outwardAngle = 90 + (180 / Math.PI) * Math.atan2(spawnY - cy, spawnX - cx);
  this.dx = this.getDeltaX();
  this.dy = this.getDeltaY();
  this.alpha = 0;
  this.drawAlpha = 0;
  this.targetAlpha = random(_.minAlpha, _.maxAlpha);
  this.fadeInComplete = false;
  if (_.spawnFromPoint && _.staggerSpawn > 0 && !this.hasSpawned) {
    // initial spawn only: use settings.count for linear distribution over staggerSpawn seconds
    const count = _.count || 1;
    const steps = Math.max(count - 1, 1);
    const fraction = this.index / steps;
    this.spawnAt = fraction * _.staggerSpawn;
    this.hasSpawned = false;
  } else {
    this.spawnAt = 0;
    this.hasSpawned = true;
  }
};

/**
 * initialise a particle with the default values from
 * the Sparticles instance settings.
 * these values do not change when the particle goes offscreen
 */
Sparticle.prototype.init = function() {
  const _ = this.settings;
  const canvas = this.canvas;
  this.alpha = 0;
  if (_.speed > 0 || _.alphaSpeed === 0) {
    this.alpha = random(_.minAlpha, _.maxAlpha);
  }
  this.drawAlpha = this.alpha;
  if (_.spawnFromPoint) {
    this.setSpawnFromAreaAndVelocity();
  } else if (this.parent && this.parent.flowing && this.parent.flowPad) {
    // Same region a later reset travels through, including off the canvas.
    // Starting everyone inside leaves a gap the first time they leave.
    const pad = this.parent.flowPad;
    this.px = round(random(-pad, canvas.width + pad));
    this.py = round(random(-pad, canvas.height + pad));
  } else if (_.bounce) {
    this.px = round(random(2, canvas.width - this.size - 2));
    this.py = round(random(2, canvas.height - this.size - 2));
  } else {
    this.px = round(random(-this.size * 2, canvas.width + this.size));
    this.py = round(random(-this.size * 2, canvas.height + this.size));
  }
  if (this.parent.modules) {
    this.parent.hook("ready", this);
  }
};

/**
 * reset the particle after it has gone off canvas.
 * this should be better than popping it from the array
 * and creating a new particle instance.
 */
Sparticle.prototype.reset = function() {
  // give the particle a new set of initial values
  this.setup();
  if (this.settings.spawnFromPoint) {
    this.hasSpawned = true;
    this.spawnAt = 0;
    this.setSpawnFromAreaAndVelocity();
    return;
  }
  // set the particle's Y position
  if (this.py < 0) {
    this.py = this.canvas.height + this.size * 2;
  } else if (this.py > this.canvas.height) {
    this.py = 0 - this.size * 2;
  }
  // set the particle's X position
  if (this.px < 0) {
    this.px = this.canvas.width + this.size * 2;
  } else if (this.px > this.canvas.width) {
    this.px = 0 - this.size * 2;
  }
};

/**
 * bounce the particle off the edge of canvas
 * when it has touched
 */
Sparticle.prototype.bounce = function() {
  const width = this.canvas.width;
  const height = this.canvas.height;
  let reflected = false;

  // Only the component still heading into the edge. Flipping every frame
  // while the particle overlaps the edge sends it back into the wall,
  // and chaos then holds it there.
  if (this.py <= 0 && this.dy < 0) {
    this.dy = -this.dy;
    if (this.horizontal) {
      this.dd = -this.dd;
    }
    this.py = 0;
    reflected = true;
  } else if (this.py + this.size >= height && this.dy > 0) {
    this.dy = -this.dy;
    if (this.horizontal) {
      this.dd = -this.dd;
    }
    this.py = height - this.size;
    reflected = true;
  }
  if (this.px <= 0 && this.dx < 0) {
    this.dx = -this.dx;
    if (this.vertical) {
      this.dd = -this.dd;
    }
    this.px = 0;
    reflected = true;
  } else if (this.px + this.size >= width && this.dx > 0) {
    this.dx = -this.dx;
    if (this.vertical) {
      this.dd = -this.dd;
    }
    this.px = width - this.size;
    reflected = true;
  }
  if (reflected && this.parent.modules) {
    this.parent.hook("bounced", this);
  }
};

/**
 * check if the particle is off the canvas based
 * on it's current position
 * @returns {Boolean} is the particle completely off canvas
 */
Sparticle.prototype.isOffCanvas = function() {
  const parent = this.parent;
  // Flow field keeps a wide margin so a curve can leave and come back.
  // Pulse still recycles at the normal edge so spent particles rejoin the pool.
  const margin = parent && parent.flowPad && !parent.pulsing ? parent.flowPad : this.size * 2;
  const topleft = 0 - margin;
  const bottom = this.canvas.height + margin;
  const right = this.canvas.width + margin;
  return this.px < topleft || this.px > right || this.py < topleft || this.py > bottom;
};

/**
 * check if the particle is touching the canvas edge
 * @returns {Boolean} is the particle touching edge
 */
Sparticle.prototype.isTouchingEdge = function() {
  const topleft = 0;
  const bottom = this.canvas.height - this.size;
  const right = this.canvas.width - this.size;
  return this.px < topleft || this.px > right || this.py < topleft || this.py > bottom;
};

/**
 * get a random color for the particle from the
 * array of colors set in the options object
 * @returns {String} - random color from color array
 */
Sparticle.prototype.getColor = function() {
  if (this.settings.color === "random") {
    return randomArray(this.colors);
  } else if (Array.isArray(this.settings.color)) {
    return randomArray(this.settings.color);
  } else {
    return this.settings.color;
  }
};

/**
 * get a random shape for the particle from the
 * array of shapes set in the options object
 * @returns {String} - random shape from shape array
 */
Sparticle.prototype.getShape = function() {
  if (this.settings.shape === "random") {
    return randomArray(this.shapes);
  } else if (Array.isArray(this.settings.shape)) {
    return randomArray(this.settings.shape);
  } else {
    return this.settings.shape;
  }
};

/**
 * get the image for the particle from the array
 * of possible image urls
 * @returns {String} - random imageUrl from imageUrl array
 */
Sparticle.prototype.getImage = function() {
  if (Array.isArray(this.settings.imageUrl)) {
    return randomArray(this.settings.imageUrl);
  } else {
    return this.settings.imageUrl;
  }
};

/**
 * get a random character for the particle from the
 * trimmed characters list on the parent instance
 * @returns {String} - random character from the characters array
 */
Sparticle.prototype.getCharacter = function() {
  if (this.characters && this.characters.length) {
    return randomArray(this.characters);
  }
  return "*";
};

/**
 * get the style of the particle, either "fill" or "stroke"
 * depending on the settings as fill/stroke/both
 * @returns {String} - either "fill" or "stroke"
 */
Sparticle.prototype.getStyle = function() {
  return randomArray(this.styles);
};

/**
 * get a random delta (velocity) for the particle
 * based on the speed, and the parallax value (if applicable).
 * Parallax is multiplicative: smaller-than-median particles move slower,
 * larger move faster; average speed stays stable when parallax changes.
 * @returns {Number} - the velocity to be applied to the particle
 */
Sparticle.prototype.getDelta = function() {
  const baseDelta = this.settings.speed * 0.1;
  if (!this.settings.speed || !this.settings.parallax) {
    return baseDelta;
  }
  const referenceSize = (this.settings.minSize + this.settings.maxSize) / 2;
  const parallaxMultiplier = 1 + (this.settings.parallax / 100) * (this.size / referenceSize - 1);
  return baseDelta * parallaxMultiplier;
};

/**
 * get a random variable speed for use as a multiplier,
 * based on the values given in the settings object, this
 * can be positive or negative
 * @returns {Number} - a variable delta speed
 */
Sparticle.prototype.getDeltaVariance = function(v = 0) {
  const s = this.settings.speed || 10;
  if (v > 0) {
    return (random(-v, v) * s) / 100;
  } else {
    return 0;
  }
};

/**
 * get the direction angle in degrees for this particle (global direction
 * or per-particle outward angle when spawnFromPoint).
 * @returns {Number} - angle in degrees (0 = up)
 */
Sparticle.prototype.getDirectionAngle = function() {
  if (this.settings.spawnFromPoint && this.outwardAngle != null) {
    return this.outwardAngle;
  }
  return this.settings.direction;
};

/**
 * get a random delta on the X axis, taking in to account
 * the variance range in the settings object and the particle's
 * direction as a multiplier
 * @returns {Number} - the X delta to be applied to particle
 */
Sparticle.prototype.getDeltaX = function() {
  const d = this.getDelta();
  const dv = this.getDeltaVariance(this.settings.xVariance);
  return cartesian(this.getDirectionAngle())[0] * d + dv;
};

/**
 * get a random delta on the Y axis, taking in to account
 * the variance range in the settings object and the particle's
 * direction as a multiplier
 * @returns {Number} - the Y delta to be applied to particle
 */
Sparticle.prototype.getDeltaY = function() {
  const d = this.getDelta();
  const dv = this.getDeltaVariance(this.settings.yVariance);
  return cartesian(this.getDirectionAngle())[1] * d + dv;
};

/**
 * get a random delta for the alpha change over time from
 * between a positive and negative alpha variance value
 * @returns {Number} - the alpha delta to be applied to particle
 */
Sparticle.prototype.getAlphaDelta = function() {
  let variance = this.settings.alphaVariance;
  let a = random(1, variance + 1);
  if (roll(1 / 2)) {
    a = -a;
  }
  return a;
};

/**
 * return a random drift value either positive or negative
 * @returns {Number} - the drift value
 */
Sparticle.prototype.getDriftDelta = function() {
  if (!this.settings.drift) {
    return 0;
  } else {
    return random(
      this.settings.drift - this.settings.drift / 2,
      this.settings.drift + this.settings.drift / 2
    );
  }
};

/**
 * return a random rotation value either positive or negative.
 * Rotation is scaled by 0.5 so the 0–20 range gives a gentler spin.
 * @returns {Number} - the rotation value
 */
Sparticle.prototype.getRotationDelta = function() {
  let r = 0;
  if (this.settings.rotate && this.settings.rotation) {
    r = radian(random(0.5, 1.5) * this.settings.rotation * 0.5);
    if (roll(1 / 2)) {
      r = -r;
    }
  }
  return r;
};

/**
 * progress the particle's frame number, as well
 * as the internal values for both the particle's
 * position and the particle's alpha.
 * @returns {Object} - reference to the current Sparticle instance
 */
Sparticle.prototype.update = function() {
  this.frame += 1;
  if (this.parent.modules && this.parent.hook("gate", this) === false) {
    return this;
  }
  const stagger =
    this.settings.spawnFromPoint && this.settings.staggerSpawn > 0 && !this.hasSpawned;
  if (stagger && this.parent && typeof this.parent.time === "number") {
    const time = this.parent.time;
    if (time < this.spawnAt) {
      // not yet spawned; keep invisible and stationary
      this.alpha = 0;
      this.drawAlpha = 0;
      return this;
    }
    this.hasSpawned = true;
  }
  this.updatePosition();
  this.updateAlpha();
  // Keep `alpha` as the fade/twinkle state. Plugins scale `drawAlpha` for
  // this frame, so the next update still sees the unmultiplied value.
  if (this.parent.modules) {
    this.drawAlpha = this.alpha;
    this.parent.hook("alpha", this);
  }
  return this;
};

/**
 * progress the particle's alpha value depending on the
 * alphaSpeed and the twinkle setting. When spawnFromPoint,
 * particles fade in from 0 to targetAlpha using da before normal alpha behavior.
 * @returns {Number} - new alpha value of the particle
 */
Sparticle.prototype.updateAlpha = function() {
  const _ = this.settings;
  // Fade-in from spawn only until we've reached targetAlpha once; then use normal fade/twinkle
  if (
    _.spawnFromPoint &&
    this.targetAlpha != null &&
    !this.fadeInComplete &&
    this.alpha < this.targetAlpha
  ) {
    const fadeInTick = (Math.abs(this.da) / 1000) * (_.alphaSpeed || 1) * 0.5;
    this.alpha = Math.min(this.targetAlpha, this.alpha + fadeInTick);
    if (this.alpha >= this.targetAlpha) {
      this.fadeInComplete = true;
    }
    return this.alpha;
  }
  if (_.alphaSpeed > 0) {
    if (_.twinkle) {
      this.alpha = this.updateTwinkle();
    } else {
      this.alpha = this.updateFade();
    }
  }
  return this.alpha;
};

/**
 * progress the particle's alpha value according to
 * the fading effect
 * @returns {Number} - new alpha value of the particle
 */
Sparticle.prototype.updateFade = function() {
  const tick = (this.da / 1000) * this.settings.alphaSpeed * 0.5;
  let alpha = this.alpha + tick;
  const over = this.da > 0 && alpha > this.settings.maxAlpha;
  const under = this.da < 0 && alpha < this.settings.minAlpha;
  // if the alpha is over or under the min or max values,
  // then we reverse the delta so that it can increase or
  // decrease in opacity in the opposite direction
  if (over || under) {
    this.da = -this.da;
    alpha = this.settings.maxAlpha;
    if (under) {
      alpha = this.settings.minAlpha;
    }
  }
  return alpha;
};

/**
 * progress the particle's alpha value according to
 * the twinkle effect
 * @returns {Number} - new alpha value of the particle
 */
Sparticle.prototype.updateTwinkle = function() {
  let alpha = this.alpha;
  const delta = Math.abs(this.da);
  const over = alpha > this.settings.maxAlpha;
  const under = alpha < this.settings.minAlpha;
  const tick = (delta / 1000) * this.settings.alphaSpeed * 0.5;
  const flickerOn = roll(1 / 30);
  const flickerOff = roll(1 / 30);
  // if the particle is resetting the twinkle effect, then
  // we simply want to quickly get back to max alpha
  // over a short period of time, otherwise just advance the tick
  if (this.resettingTwinkle) {
    alpha += tick * 5;
  } else if (flickerOn) {
    alpha += tick * 50;
  } else if (flickerOff) {
    alpha -= tick * 25;
  } else {
    alpha -= tick;
  }
  // once the alpha is under the min alpha value, then we need
  // to set the twinkle effect to reset, and once it is over
  // the max alpha, we stop resetting.
  if (under) {
    this.resettingTwinkle = true;
    alpha = this.settings.minAlpha;
  } else if (over) {
    this.resettingTwinkle = false;
    alpha = this.settings.maxAlpha;
  }
  return alpha;
};

/**
 * progress the particle's position values, rotation and drift
 * according to the settings given
 */
Sparticle.prototype.updatePosition = function() {
  const parent = this.parent;
  if (parent.modules) {
    parent.hook("influence", this);
  }

  if (!parent.flowing && this.settings.bounce && this.isTouchingEdge()) {
    this.bounce();
  } else if (this.isOffCanvas()) {
    if (parent.modules) {
      const verdict = parent.hookResult("recycle", this);
      if (verdict === false) {
        return;
      }
      if (verdict !== "hold") {
        this.reset();
        return;
      }
    } else {
      this.reset();
      return;
    }
  }

  this.px += this.dx;
  this.py += this.dy;
  // drift must be applied after position x/y
  // as it modifies the values by wave function
  this.updateDrift();
  this.updateRotation();
};

/**
 * progress the particle's rotation value according
 * to the settings given. `align` overrides spin and aims the sprite
 * along this frame's travel, including the drift step just applied.
 */
Sparticle.prototype.updateRotation = function() {
  if (this.settings.align) {
    const vx = this.dx + (this.driftX || 0);
    const vy = this.dy + (this.driftY || 0);
    if (vx * vx + vy * vy > 1e-6) {
      // Sprites are drawn pointing up. Positive canvas rotation is clockwise
      // in screen space, so atan2(vx, -vy) turns that up-axis onto the velocity.
      this.rotation = Math.atan2(vx, -vy);
    }
    return;
  }
  if (this.settings.rotate && this.settings.rotation) {
    this.rotation += this.dr;
  }
};

/**
 * progress the particle's drift value according to the settings given.
 * Drift is always applied perpendicular to the particle's direction of travel:
 * for spawnFromPoint we use the fixed outward angle; otherwise we derive
 * direction from the current velocity (dx, dy).
 */
Sparticle.prototype.updateDrift = function() {
  const _ = this.settings;
  if (!_.drift || !_.speed) {
    this.driftX = 0;
    this.driftY = 0;
    return;
  }
  const wave = (cartesian(this.frame + this.frameoffset)[0] * this.dd) / (this.getDelta() * 15);
  const travelAngle =
    _.spawnFromPoint && this.outwardAngle != null
      ? this.outwardAngle
      : 90 + (180 / Math.PI) * Math.atan2(this.dy, this.dx);
  const perp = cartesian(travelAngle + 90);
  this.driftX = wave * perp[0];
  this.driftY = wave * perp[1];
  this.px += this.driftX;
  this.py += this.driftY;
};

Sparticle.prototype.render = function(canvasses) {
  let particleCanvas;
  if (this.shape === "image") {
    particleCanvas = canvasses[this.color][this.shape][this.image];
  } else if (this.shape === "character") {
    particleCanvas = canvasses[this.color][this.shape][this.character];
  } else {
    particleCanvas = canvasses[this.color][this.shape][this.style];
  }
  const canvasSize = particleCanvas.width;
  const ctx = this.ctx;
  // A baked sprite is already the on-screen size, halo included. A stamp
  // filter is also in screen pixels. Either one skips the scaled draw,
  // which would shrink or grow that radius with the sprite.
  let baked;
  if (this.parent.spriting) {
    baked = this.parent.hookResult("sprite", this);
  }
  let filter;
  if (this.parent.stamping) {
    filter = this.parent.hookResult("stamp", this);
  }
  if ((baked && baked.canvas) || filter) {
    const pad = baked && baked.canvas ? baked.pad || 0 : 0;
    const image = baked && baked.canvas ? baked.canvas : particleCanvas;
    ctx.save();
    if (filter) {
      ctx.filter = filter;
    }
    ctx.globalAlpha = clamp(this.parent.modules ? this.drawAlpha : this.alpha, 0, 1);
    this.renderRotate();
    if (baked && baked.canvas) {
      ctx.drawImage(image, this.px - pad, this.py - pad);
    } else {
      ctx.drawImage(image, 0, 0, canvasSize, canvasSize, this.px, this.py, this.size, this.size);
    }
    ctx.restore();
    return this;
  }
  const scale = this.size / canvasSize;
  const px = this.px / scale;
  const py = this.py / scale;
  ctx.globalAlpha = clamp(this.parent.modules ? this.drawAlpha : this.alpha, 0, 1);
  this.renderRotate();
  ctx.transform(scale, 0, 0, scale, 0, 0);
  ctx.drawImage(particleCanvas, 0, 0, canvasSize, canvasSize, px, py, canvasSize, canvasSize);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return this;
};

Sparticle.prototype.renderRotate = function() {
  if (this.shape !== "circle" && (this.settings.align || this.settings.rotate)) {
    const centerX = this.px + this.size / 2;
    const centerY = this.py + this.size / 2;
    this.ctx.translate(centerX, centerY);
    this.ctx.rotate(this.rotation);
    this.ctx.translate(-centerX, -centerY);
  }
};
