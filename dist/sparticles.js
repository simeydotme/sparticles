/**!
 * Sparticles - Lightweight, High Performance Particles in Canvas
 * @version 2.5.2
 * @license MPL-2.0
 * @author simeydotme <simey.me@gmail.com>
 * @website http://sparticlesjs.dev
 * @repository https://github.com/simeydotme/sparticles.git
 */

var Sparticles = (function () {
  'use strict';

  function _defineProperty(e, r, t) {
    return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
      value: t,
      enumerable: true,
      configurable: true,
      writable: true
    }) : e[r] = t, e;
  }
  function ownKeys(e, r) {
    var t = Object.keys(e);
    if (Object.getOwnPropertySymbols) {
      var o = Object.getOwnPropertySymbols(e);
      r && (o = o.filter(function (r) {
        return Object.getOwnPropertyDescriptor(e, r).enumerable;
      })), t.push.apply(t, o);
    }
    return t;
  }
  function _objectSpread2(e) {
    for (var r = 1; r < arguments.length; r++) {
      var t = null != arguments[r] ? arguments[r] : {};
      r % 2 ? ownKeys(Object(t), true).forEach(function (r) {
        _defineProperty(e, r, t[r]);
      }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
        Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
      });
    }
    return e;
  }
  function _toPrimitive(t, e) {
    if ("object" != typeof t && "function" != typeof t || !t) return t;
    for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o;
    throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value");
  }
  function _toPropertyKey(t) {
    var i = _toPrimitive(t, "string");
    return "symbol" == typeof i ? i : i + "";
  }

  /**
   * Limited Animation Frame method, to allow running
   * a given handler at the maximum desired frame rate.
   * inspired from https://gist.github.com/addyosmani/5434533
   * @param {Function} handler method to execute upon every frame
   * @param {Number} fps how many frames to render every second
   */
  var AnimationFrame = function AnimationFrame() {
    var handler = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : function () {};
    var fps = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 60;
    this.fps = fps;
    this.handler = handler;
    var renderId = 0;

    /**
     * begin the animation loop which is assigned
     * to the instance in the constructor
     */
    this.start = function () {
      var _this = this;
      if (!this.started) {
        var then = performance.now();
        var interval = 1000 / this.fps;
        var tolerance = 0;
        var _loop = function loop(now) {
          var delta = now - then;
          renderId = requestAnimationFrame(_loop);
          if (delta >= interval - tolerance) {
            _this.handler(delta);
            then = now - delta % interval;
          }
        };
        renderId = requestAnimationFrame(_loop);
        this.started = true;
      }
    };

    /**
     * stop the currently running animation loop
     */
    this.stop = function () {
      cancelAnimationFrame(renderId);
      this.started = false;
    };
  };

  /**
   * return the cartesian x/y delta value from a degree
   * eg: 90 (→) = [1,0]
   * @param {Number} angle angle in degrees
   * @returns {Number[]} cartesian delta values
   */
  var cartesian = function cartesian(angle) {
    return [Math.cos(radian(angle - 90)), Math.sin(radian(angle - 90))];
  };

  /**
   * clamp the input number to the min/max values
   * @param {Number} value value to clamp between min and max
   * @param {Number} min minimum value possible
   * @param {Number} max maximum value possible
   * @returns {Number} the input num clamped between min/max
   */
  var clamp = function clamp(value) {
    var min = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 0;
    var max = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 1;
    return Math.max(min, Math.min(max, value));
  };
  /**
   * return the radian equivalent to a degree value
   * @param {Number} angle angle in degrees
   * @returns {Number} radian equivalent
   */
  var radian = function radian(angle) {
    return angle * Math.PI / 180;
  };

  /**
   * return random number between a min and max value
   * @param {Number} min minimum value
   * @param {Number} max maximum value
   * @param {Boolean} rounded should the result be rounded
   * @returns {Number} a random number between min and max
   */
  var random = function random() {
    var min = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 0;
    var max = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
    var value = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : Math.random();
    if (max <= min) {
      value = min;
    } else if ((min !== 0 || max !== 1) && max > min) {
      value = value * (max - min) + min;
    }
    return value;
  };

  /**
   * return a random value from an array
   * @param {Array} array an array to get random value from
   * @returns {*} random value from array
   */
  var randomArray = function randomArray(array) {
    return array[Math.floor(random(0, array.length))];
  };

  /**
   * return a random HSL colour string for use in random color effect
   * @returns {String} "hsl(100,100,80)"
   */
  var randomHsl = function randomHsl() {
    var h = round(random(0, 360));
    var s = round(random(90, 100));
    var l = round(random(45, 85));
    return "hsl(".concat(h, ",").concat(s, "%,").concat(l, "%)");
  };

  /**
   * return a boolean to pass a dice roll
   * @param {Number} odds a fraction to use as the probability, can be supplied as "1/2"
   * @returns {Boolean}
   */
  var roll = function roll(odds) {
    return odds > random();
  };

  /**
   * round a number to the nearest integer value
   * @param {Number} value value to round to the nearest integer
   * @returns {Number} nearest integer
   */
  var round = function round(value) {
    return 0.5 + value | 0;
  };

  /**
   * Sparticle Constructor;
   * creates an individual particle for use in the Sparticles() class
   * @param {Object} parent - the parent Sparticles() instance this belongs to
   * @param {Number} index - index of this particle in the parent's array
   * @returns {Object} - reference to a new Sparticle instance
   */
  var Sparticle = function Sparticle(parent, index) {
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
  Sparticle.prototype.setup = function () {
    var _ = this.settings;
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
    this.vertical = _.direction > 150 && _.direction < 210 || _.direction > 330 && _.direction < 390 || _.direction > -30 && _.direction < 30;
    this.horizontal = _.direction > 60 && _.direction < 120 || _.direction > 240 && _.direction < 300;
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
  Sparticle.prototype.getSpawnLocation = function () {
    var locations = this.settings.spawnLocations;
    var tuples = Array.isArray(locations) ? locations.filter(function (item) {
      return Array.isArray(item) && item.length >= 2;
    }) : [];
    var normalized = tuples.length > 0 ? tuples.map(function (tuple) {
      return [clamp(tuple[0] != null ? tuple[0] : 50, 0, 100), clamp(tuple[1] != null ? tuple[1] : 50, 0, 100)];
    }) : [[50, 50]];
    var index = this.index % normalized.length;
    return normalized[index];
  };

  /**
   * set spawn position, travel angle, velocity and alpha values for spawnFromPoint mode.
   * Supports spawnArea, spawnLocations, and safe re-roll for on-canvas spawn placement.
   */
  Sparticle.prototype.setSpawnFromAreaAndVelocity = function () {
    var _ = this.settings;
    var canvas = this.canvas;
    var location = this.getSpawnLocation();
    var cx = location[0] / 100 * canvas.width;
    var cy = location[1] / 100 * canvas.height;
    var pct = clamp(_.spawnArea != null ? _.spawnArea : 20, 0, 90);
    var diameter = pct / 100 * canvas.width;
    var rMax = diameter / 2;
    var half = this.size / 2;
    var maxAttempts = 40;
    var attempts = 0;
    var spawnX = cx;
    var spawnY = cy;
    while (attempts < maxAttempts) {
      var angle = random(0, 2 * Math.PI);
      var r = random(0, rMax);
      spawnX = cx + r * Math.cos(angle);
      spawnY = cy + r * Math.sin(angle);
      var onCanvas = spawnX - half >= 0 && spawnY - half >= 0 && spawnX + half <= canvas.width && spawnY + half <= canvas.height;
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
    this.outwardAngle = 90 + 180 / Math.PI * Math.atan2(spawnY - cy, spawnX - cx);
    this.dx = this.getDeltaX();
    this.dy = this.getDeltaY();
    this.alpha = 0;
    this.drawAlpha = 0;
    this.targetAlpha = random(_.minAlpha, _.maxAlpha);
    this.fadeInComplete = false;
    if (_.spawnFromPoint && _.staggerSpawn > 0 && !this.hasSpawned) {
      // initial spawn only: use settings.count for linear distribution over staggerSpawn seconds
      var count = _.count || 1;
      var steps = Math.max(count - 1, 1);
      var fraction = this.index / steps;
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
  Sparticle.prototype.init = function () {
    var _ = this.settings;
    var canvas = this.canvas;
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
      var pad = this.parent.flowPad;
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
  Sparticle.prototype.reset = function () {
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
  Sparticle.prototype.bounce = function () {
    var width = this.canvas.width;
    var height = this.canvas.height;
    var reflected = false;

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
  Sparticle.prototype.isOffCanvas = function () {
    var parent = this.parent;
    // Flow field keeps a wide margin so a curve can leave and come back.
    // Pulse still recycles at the normal edge so spent particles rejoin the pool.
    var margin = parent && parent.flowPad && !parent.pulsing ? parent.flowPad : this.size * 2;
    var topleft = 0 - margin;
    var bottom = this.canvas.height + margin;
    var right = this.canvas.width + margin;
    return this.px < topleft || this.px > right || this.py < topleft || this.py > bottom;
  };

  /**
   * check if the particle is touching the canvas edge
   * @returns {Boolean} is the particle touching edge
   */
  Sparticle.prototype.isTouchingEdge = function () {
    var topleft = 0;
    var bottom = this.canvas.height - this.size;
    var right = this.canvas.width - this.size;
    return this.px < topleft || this.px > right || this.py < topleft || this.py > bottom;
  };

  /**
   * get a random color for the particle from the
   * array of colors set in the options object
   * @returns {String} - random color from color array
   */
  Sparticle.prototype.getColor = function () {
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
  Sparticle.prototype.getShape = function () {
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
  Sparticle.prototype.getImage = function () {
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
  Sparticle.prototype.getCharacter = function () {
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
  Sparticle.prototype.getStyle = function () {
    return randomArray(this.styles);
  };

  /**
   * get a random delta (velocity) for the particle
   * based on the speed, and the parallax value (if applicable).
   * Parallax is multiplicative: smaller-than-median particles move slower,
   * larger move faster; average speed stays stable when parallax changes.
   * @returns {Number} - the velocity to be applied to the particle
   */
  Sparticle.prototype.getDelta = function () {
    var baseDelta = this.settings.speed * 0.1;
    if (!this.settings.speed || !this.settings.parallax) {
      return baseDelta;
    }
    var referenceSize = (this.settings.minSize + this.settings.maxSize) / 2;
    var parallaxMultiplier = 1 + this.settings.parallax / 100 * (this.size / referenceSize - 1);
    return baseDelta * parallaxMultiplier;
  };

  /**
   * get a random variable speed for use as a multiplier,
   * based on the values given in the settings object, this
   * can be positive or negative
   * @returns {Number} - a variable delta speed
   */
  Sparticle.prototype.getDeltaVariance = function () {
    var v = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 0;
    var s = this.settings.speed || 10;
    if (v > 0) {
      return random(-v, v) * s / 100;
    } else {
      return 0;
    }
  };

  /**
   * get the direction angle in degrees for this particle (global direction
   * or per-particle outward angle when spawnFromPoint).
   * @returns {Number} - angle in degrees (0 = up)
   */
  Sparticle.prototype.getDirectionAngle = function () {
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
  Sparticle.prototype.getDeltaX = function () {
    var d = this.getDelta();
    var dv = this.getDeltaVariance(this.settings.xVariance);
    return cartesian(this.getDirectionAngle())[0] * d + dv;
  };

  /**
   * get a random delta on the Y axis, taking in to account
   * the variance range in the settings object and the particle's
   * direction as a multiplier
   * @returns {Number} - the Y delta to be applied to particle
   */
  Sparticle.prototype.getDeltaY = function () {
    var d = this.getDelta();
    var dv = this.getDeltaVariance(this.settings.yVariance);
    return cartesian(this.getDirectionAngle())[1] * d + dv;
  };

  /**
   * get a random delta for the alpha change over time from
   * between a positive and negative alpha variance value
   * @returns {Number} - the alpha delta to be applied to particle
   */
  Sparticle.prototype.getAlphaDelta = function () {
    var variance = this.settings.alphaVariance;
    var a = random(1, variance + 1);
    if (roll(1 / 2)) {
      a = -a;
    }
    return a;
  };

  /**
   * return a random drift value either positive or negative
   * @returns {Number} - the drift value
   */
  Sparticle.prototype.getDriftDelta = function () {
    if (!this.settings.drift) {
      return 0;
    } else {
      return random(this.settings.drift - this.settings.drift / 2, this.settings.drift + this.settings.drift / 2);
    }
  };

  /**
   * return a random rotation value either positive or negative.
   * Rotation is scaled by 0.5 so the 0–20 range gives a gentler spin.
   * @returns {Number} - the rotation value
   */
  Sparticle.prototype.getRotationDelta = function () {
    var r = 0;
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
  Sparticle.prototype.update = function () {
    this.frame += 1;
    if (this.parent.modules && this.parent.hook("gate", this) === false) {
      return this;
    }
    var stagger = this.settings.spawnFromPoint && this.settings.staggerSpawn > 0 && !this.hasSpawned;
    if (stagger && this.parent && typeof this.parent.time === "number") {
      var time = this.parent.time;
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
  Sparticle.prototype.updateAlpha = function () {
    var _ = this.settings;
    // Fade-in from spawn only until we've reached targetAlpha once; then use normal fade/twinkle
    if (_.spawnFromPoint && this.targetAlpha != null && !this.fadeInComplete && this.alpha < this.targetAlpha) {
      var fadeInTick = Math.abs(this.da) / 1000 * (_.alphaSpeed || 1) * 0.5;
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
  Sparticle.prototype.updateFade = function () {
    var tick = this.da / 1000 * this.settings.alphaSpeed * 0.5;
    var alpha = this.alpha + tick;
    var over = this.da > 0 && alpha > this.settings.maxAlpha;
    var under = this.da < 0 && alpha < this.settings.minAlpha;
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
  Sparticle.prototype.updateTwinkle = function () {
    var alpha = this.alpha;
    var delta = Math.abs(this.da);
    var over = alpha > this.settings.maxAlpha;
    var under = alpha < this.settings.minAlpha;
    var tick = delta / 1000 * this.settings.alphaSpeed * 0.5;
    var flickerOn = roll(1 / 30);
    var flickerOff = roll(1 / 30);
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
  Sparticle.prototype.updatePosition = function () {
    var parent = this.parent;
    if (parent.modules) {
      parent.hook("influence", this);
    }
    if (!parent.flowing && this.settings.bounce && this.isTouchingEdge()) {
      this.bounce();
    } else if (this.isOffCanvas()) {
      if (parent.modules) {
        var verdict = parent.hookResult("recycle", this);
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
  Sparticle.prototype.updateRotation = function () {
    if (this.settings.align) {
      var vx = this.dx + (this.driftX || 0);
      var vy = this.dy + (this.driftY || 0);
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
  Sparticle.prototype.updateDrift = function () {
    var _ = this.settings;
    if (!_.drift || !_.speed) {
      this.driftX = 0;
      this.driftY = 0;
      return;
    }
    var wave = cartesian(this.frame + this.frameoffset)[0] * this.dd / (this.getDelta() * 15);
    var travelAngle = _.spawnFromPoint && this.outwardAngle != null ? this.outwardAngle : 90 + 180 / Math.PI * Math.atan2(this.dy, this.dx);
    var perp = cartesian(travelAngle + 90);
    this.driftX = wave * perp[0];
    this.driftY = wave * perp[1];
    this.px += this.driftX;
    this.py += this.driftY;
  };
  Sparticle.prototype.render = function (canvasses) {
    var particleCanvas;
    if (this.shape === "image") {
      particleCanvas = canvasses[this.color][this.shape][this.image];
    } else if (this.shape === "character") {
      particleCanvas = canvasses[this.color][this.shape][this.character];
    } else {
      particleCanvas = canvasses[this.color][this.shape][this.style];
    }
    var canvasSize = particleCanvas.width;
    var ctx = this.ctx;
    // A baked sprite is already the on-screen size, halo included. A stamp
    // filter is also in screen pixels. Either one skips the scaled draw,
    // which would shrink or grow that radius with the sprite.
    var baked;
    if (this.parent.spriting) {
      baked = this.parent.hookResult("sprite", this);
    }
    var filter;
    if (this.parent.stamping) {
      filter = this.parent.hookResult("stamp", this);
    }
    if (baked && baked.canvas || filter) {
      var pad = baked && baked.canvas ? baked.pad || 0 : 0;
      var image = baked && baked.canvas ? baked.canvas : particleCanvas;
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
    var scale = this.size / canvasSize;
    var px = this.px / scale;
    var py = this.py / scale;
    ctx.globalAlpha = clamp(this.parent.modules ? this.drawAlpha : this.alpha, 0, 1);
    this.renderRotate();
    ctx.transform(scale, 0, 0, scale, 0, 0);
    ctx.drawImage(particleCanvas, 0, 0, canvasSize, canvasSize, px, py, canvasSize, canvasSize);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return this;
  };
  Sparticle.prototype.renderRotate = function () {
    if (this.shape !== "circle" && (this.settings.align || this.settings.rotate)) {
      var centerX = this.px + this.size / 2;
      var centerY = this.py + this.size / 2;
      this.ctx.translate(centerX, centerY);
      this.ctx.rotate(this.rotation);
      this.ctx.translate(-centerX, -centerY);
    }
  };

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
  var Sparticles = function Sparticles(node, options, width, height) {
    if (arguments.length >= 1 && !(arguments[0] instanceof HTMLElement)) {
      options = arguments[0];
      width = arguments[1];
      height = arguments[2];
      node = undefined;
    }
    if (width && !height) {
      height = width;
    }
    var defaults = {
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
      yVariance: 2
    };
    this.el = node || document.body;
    this.settings = _objectSpread2(_objectSpread2({}, defaults), options);
    var hasExplicitSpawnFromPoint = options && Object.prototype.hasOwnProperty.call(options, "spawnFromPoint");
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
    this.init = function () {
      var _this = this;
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
      this.setupOffscreenCanvasses(function () {
        // Sharp sprites exist now. Plugins prepare pictures from them before
        // the first particle is placed, and again when a late image load fires this.
        if (_this.modules) {
          for (var i = 0; i < _this.modules.length; i++) {
            if (_this.modules[i].prerender) {
              _this.modules[i].prerender(_this);
            }
          }
        }
        _this.createSparticles();
        _this.start();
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
    this.handleEvent = function (event) {
      var _this2 = this;
      if (event.type === "resize") {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(function () {
          if (_this2.resizable) {
            _this2.width = _this2.el.clientWidth;
            _this2.height = _this2.el.clientHeight;
            _this2.setCanvasSize();
            if (_this2.modules) {
              for (var i = 0; i < _this2.modules.length; i++) {
                if (_this2.modules[i].resize) {
                  _this2.modules[i].resize(_this2);
                }
              }
            }
            _this2.resetSparticles();
          }
        }, 200);
      }
    };

    /**
     * start/resume the sparticles animation
     * @returns {Object} - the Sparticle instance (for chaining)
     */
    this.start = function () {
      var me = this;
      if (!this.loop) {
        this.loop = new AnimationFrame(function (t) {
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
    this.stop = function () {
      this.loop.stop();
      return this;
    };

    /**
     * destroy the current instance and free up some memory
     * @returns {Object} - the Sparticle instance (for chaining)
     */
    this.destroy = function () {
      // stop the rendering and updating
      this.stop();
      // remove the canvas element from the DOM
      this.el.removeChild(this.canvas);
      // remove the resize event for this instance
      window.removeEventListener("resize", this);
      // delete all the properties from the instance
      // to free up memory
      for (var prop in this) {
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
    this.setCanvasSize = function (width, height) {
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
    this.resetSparticles = this.createSparticles = function () {
      this.sparticles = [];
      this.time = 0;
      this.ctx.globalCompositeOperation = this.settings.composition;
      for (var i = 0; i < this.settings.count; i++) {
        this.sparticles.push(new Sparticle(this, i));
      }
      this.sort();
      return this.sparticles;
    };

    /**
     * Paint smaller particles first so they sit behind larger ones.
     * `parallax` asks for this. A plugin can too, by setting `sortBySize`.
     */
    this.sort = function () {
      if (this.settings.parallax || this.sortBySize) {
        this.sparticles.sort(function (a, b) {
          return a.size - b.size;
        });
      }
    };

    // initialise the sparticles, and return the instance.
    return this.init();
  };

  /**
   * convert the input color to an array if it isn't already
   * @returns {Array} - array of colors for use in rendering
   */
  Sparticles.prototype.getColorArray = function () {
    var colors = Array.isArray(this.settings.color) ? this.settings.color : [this.settings.color];
    var isRandom = colors.some(function (c) {
      return c === "random";
    });
    if (isRandom) {
      for (var i = 0; i < this.settings.randomColorCount; i++) {
        colors[i] = this.settings.randomColor(i, this.settings.randomColorCount);
      }
    }
    return colors;
  };

  /**
   * convert the input shape to an array if it isn't already
   * @returns {Array} - array of shapes for use in rendering
   */
  Sparticles.prototype.getShapeArray = function () {
    var shapes = Array.isArray(this.settings.shape) ? this.settings.shape : [this.settings.shape];
    var isRandom = shapes.some(function (c) {
      return c === "random";
    });
    if (isRandom) {
      shapes = ["square", "circle", "triangle"];
    }
    return shapes;
  };

  /**
   * convert the imageUrl option to an array if it isn't already
   * @returns {Array} - array of image urls for use in rendering
   */
  Sparticles.prototype.getImageArray = function () {
    return Array.isArray(this.settings.imageUrl) ? this.settings.imageUrl : [this.settings.imageUrl];
  };

  /**
   * keep the first character of each item, drop blanks and repeats
   * @returns {Array} - array of single characters for use in rendering
   */
  Sparticles.prototype.getCharacterArray = function () {
    var source = this.settings.characters;
    var raw = Array.isArray(source) ? source : source == null || source === "" ? [] : [source];
    var characters = [];
    for (var i = 0; i < raw.length; i++) {
      var text = String(raw[i] == null ? "" : raw[i]).trim();
      if (!text) {
        continue;
      }
      var character = Array.from(text)[0];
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
  Sparticles.prototype.getStyleArray = function () {
    var styles = this.settings.style;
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
  Sparticles.prototype.setupMainCanvas = function () {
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
  Sparticles.prototype.setupOffscreenCanvasses = function (callback) {
    var _this3 = this;
    var colors = this.colors.filter(function (item, index) {
      return _this3.colors.indexOf(item) === index;
    });
    var shapes = this.shapes.filter(function (item, index) {
      return _this3.shapes.indexOf(item) === index;
    });
    var styles = this.styles.filter(function (item, index) {
      return _this3.styles.indexOf(item) === index;
    });
    var imageUrls = this.imageUrls.filter(function (item, index) {
      return _this3.imageUrls.indexOf(item) === index;
    });
    var characters = this.characters.filter(function (item, index) {
      return _this3.characters.indexOf(item) === index;
    });
    var imageCount = colors.length * imageUrls.length;
    var canvasCount = colors.length * shapes.length * styles.length;
    var imagesLoaded = 0;
    var canvassesCreated = 0;
    this.canvasses = this.canvasses || {};
    colors.forEach(function (color) {
      _this3.canvasses[color] = _this3.canvasses[color] || {};
      shapes.forEach(function (shape) {
        _this3.canvasses[color][shape] = _this3.canvasses[color][shape] || {};
        if (shape === "image") {
          imageUrls.forEach(function (imageUrl, i) {
            var image = new Image();
            var imageCanvas = document.createElement("canvas");
            _this3.canvasses[color][shape][imageUrl] = imageCanvas;
            image.onload = function () {
              imagesLoaded++;
              _this3.drawOffscreenCanvasForImage(image, color, imageCanvas);
              if (callback && imagesLoaded === imageCount) {
                callback();
              }
            };
            image.onerror = function () {
              console.error("failed to load source image: ", imageUrl);
            };
            image.src = imageUrl;
          });
        } else if (shape === "character") {
          characters.forEach(function (character) {
            var canvas = document.createElement("canvas");
            _this3.canvasses[color][shape][character] = canvas;
            _this3.drawOffscreenCanvasForCharacter(character, color, canvas);
          });
        } else {
          styles.forEach(function (style) {
            var canvas = document.createElement("canvas");
            _this3.canvasses[color][shape][style] = canvas;
            canvassesCreated++;
            _this3.drawOffscreenCanvas(shape, style, color, canvas);
            if (callback && canvassesCreated === canvasCount) {
              callback();
            }
          });
        }
      });
    });
    if (callback && shapes.indexOf("character") !== -1 && shapes.indexOf("image") === -1) {
      var builtinShapes = shapes.filter(function (shape) {
        return shape !== "character";
      });
      var builtinCount = colors.length * builtinShapes.length * styles.length;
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
  Sparticles.prototype.getGlowSize = function (size) {
    return this.settings.glow;
  };

  /**
   * return the outline or stroke size of each particle
   * @param {Number} size - the size of the particle
   * @returns {Number} - the size of the outline/stroke
   */
  Sparticles.prototype.getLineSize = function (size) {
    return clamp(size / 20, 1, 5);
  };

  /**
   * return the offscreenCanvas size to generate for
   * @returns {Number} - the maxSize of the offscreen canvas
   */
  Sparticles.prototype.getOffscreenCanvasSize = function () {
    return clamp(this.settings.maxSize, this.settings.minSize, this.settings.maxSize);
  };

  /**
   * set the fill/stroke style (color & width) for each particle's offscreen canvas
   * @param {CanvasRenderingContext2D} ctx - the canvas context
   * @param {String} color - the color to fill/stroke with
   * @param {Number} lineSize - size/thickness of the stroke
   * @param {String} style - style (either "fill" or "stroke")
   */
  Sparticles.prototype.renderStyle = function (ctx, color, lineSize, style) {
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
  Sparticles.prototype.renderGlow = function (ctx, color, size) {
    var glowSize = this.getGlowSize(size) / 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = glowSize;
  };

  /**
   * fill or stroke each particle's offscreen canvas depending on the given setting
   * @param {CanvasRenderingContext2D} ctx - the canvas context
   * @param {String} style - style (either "fill" or "stroke")
   */
  Sparticles.prototype.renderColor = function (ctx, style, path) {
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
  Sparticles.prototype.drawOffscreenCanvas = function (shape, style, color, canvas) {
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
  Sparticles.prototype.offScreenCanvas.circle = function (style, color, canvas) {
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize();
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var shapeSize = style === "stroke" ? size - lineSize : size;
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
  Sparticles.prototype.offScreenCanvas.square = function (style, color, canvas) {
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize();
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var shapeSize = style === "stroke" ? size - lineSize : size;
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
  Sparticles.prototype.offScreenCanvas.line = function (style, color, canvas) {
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize() * 1.5;
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var startx = canvasSize / 2;
    var starty = canvasSize / 2 - size / 2;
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
  Sparticles.prototype.offScreenCanvas.triangle = function (style, color, canvas) {
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize();
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var shapeSize = style === "stroke" ? size - lineSize : size;
    var height = shapeSize * (Math.sqrt(3) / 2);
    var startx = canvasSize / 2;
    var starty = canvasSize / 2 - shapeSize / 2;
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
  Sparticles.prototype.offScreenCanvas.diamond = function (style, color, canvas) {
    var pathSize = 100;
    var path = new Path2D("M43,83.74,48.63,99a1.46,1.46,0,0,0,2.74,0L57,83.74A45.09,45.09,0,0,1,83.74,57L99,51.37a1.46,1.46,0,0,0,0-2.74L83.74,43A45.11,45.11,0,0,1,57,16.26L51.37,1a1.46,1.46,0,0,0-2.74,0L43,16.26A45.11,45.11,0,0,1,16.26,43L1,48.63a1.46,1.46,0,0,0,0,2.74L16.26,57A45.09,45.09,0,0,1,43,83.74Z");
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize();
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var scale = canvasSize / ((pathSize + glowSize) * 1.1);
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
  Sparticles.prototype.offScreenCanvas.star = function (style, color, canvas) {
    var pathSize = 100;
    var path = new Path2D("M99.86,36.45a2.94,2.94,0,0,0-2.37-2l-31-4.54L52.63,1.64a2.93,2.93,0,0,0-5.26,0L33.51,29.91l-31,4.54a3,3,0,0,0-2.37,2,3,3,0,0,0,.74,3l22.44,22L18,92.55A2.94,2.94,0,0,0,20.91,96a2.86,2.86,0,0,0,1.36-.34L50,81,77.73,95.66a2.91,2.91,0,0,0,3.08-.22A3,3,0,0,0,82,92.55l-5.3-31.07,22.44-22A3,3,0,0,0,99.86,36.45Z");
    var ctx = canvas.getContext("2d");
    var size = this.getOffscreenCanvasSize();
    var lineSize = this.getLineSize(size);
    var glowSize = this.getGlowSize(size);
    var canvasSize = size + lineSize * 2 + glowSize;
    var scale = canvasSize / ((pathSize + glowSize) * 1.1);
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
  Sparticles.prototype.drawOffscreenCanvasForImage = function (image, color, canvas) {
    var size = image.width;
    var ctx = canvas.getContext("2d");
    var glow = this.getGlowSize(size);
    // Shape sprites are drawn at maxSize and then scaled to the particle.
    // Scale the halo into this image's pixels so the same `glow` reads the
    // same size on screen. Tint before the shadow: blurring the tint rect
    // would follow the image box instead of the art's alpha.
    var shapeSize = this.getOffscreenCanvasSize() || size || 1;
    var glowSize = glow && size ? glow * (size / shapeSize) : 0;
    var canvasSize = Math.ceil(size + glowSize);
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    var tinted = glowSize ? document.createElement("canvas") : canvas;
    var tctx = glowSize ? tinted.getContext("2d") : ctx;
    if (glowSize) {
      tinted.width = size;
      tinted.height = size;
    }
    tctx.drawImage(image, 0, 0, size, size, 0, 0, size, size);
    tctx.globalCompositeOperation = "source-atop";
    tctx.fillStyle = color;
    tctx.fillRect(0, 0, size, size);
    if (glowSize) {
      var offset = (canvasSize - size) / 2;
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
  Sparticles.prototype.drawOffscreenCanvasForCharacter = function (character, color, canvas) {
    var size = this.getOffscreenCanvasSize();
    var ctx = canvas.getContext("2d");
    var glow = this.getGlowSize(size);
    var glowSize = glow && size ? glow : 0;
    var canvasSize = Math.ceil(size + glowSize);
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    var glyph = glowSize ? document.createElement("canvas") : canvas;
    var gctx = glowSize ? glyph.getContext("2d") : ctx;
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
      var offset = (canvasSize - size) / 2;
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
  Sparticles.prototype.drawFrame = function (t) {
    if (typeof t === "number") {
      this.dt = t / 1000;
      this.time += this.dt;
    } else {
      this.dt = 0;
    }
    if (this.modules) {
      for (var i = 0; i < this.modules.length; i++) {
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
    for (var _i = 0; _i < this.sparticles.length; _i++) {
      var sparticle = this.sparticles[_i];
      sparticle.update();
      if (!sparticle.dormant) {
        sparticle.render(this.canvasses);
      }
    }
    this.sort();
    if (this.modules) {
      for (var _i2 = 0; _i2 < this.modules.length; _i2++) {
        if (this.modules[_i2].paint) {
          this.modules[_i2].paint(this);
        }
      }
    }
    return this.sparticles;
  };

  // Half of one 8-bit step, in the filter's 0–1 alpha. round(a * keep) lands
  // back on a once a * trailOpacity is under 0.5, so the pixel never reaches 0.
  // Subtracting this half-step makes that floor move.
  var TRAIL_ALPHA_BIAS = 0.5 / 255;
  // `trailOpacity` is the fraction removed over this long. Each paint takes its
  // share of that window, so 60fps and 120fps stay the same length and each
  // stamp is a step fainter than the next. Applying the whole fraction at the
  // end of the window holds several stamps at one alpha, and the trail rings.
  var TRAIL_FADE_INTERVAL = 4 / 120;
  var TRAIL_FILTER_ID = "sparticles-trail-fade";
  var TRAIL_FILTER_REF = "url(#" + TRAIL_FILTER_ID + ")";
  function trailFilterNode() {
    if (Sparticles._trailFilterNode) return Sparticles._trailFilterNode;
    if (typeof document === "undefined" || typeof document.createElementNS !== "function") {
      return null;
    }
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("id", "sparticles-trail-svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.pointerEvents = "none";
    var filter = document.createElementNS(ns, "filter");
    filter.setAttribute("id", TRAIL_FILTER_ID);
    // The default filter region is larger than the canvas and resamples it.
    filter.setAttribute("x", "0");
    filter.setAttribute("y", "0");
    filter.setAttribute("width", "100%");
    filter.setAttribute("height", "100%");
    filter.setAttribute("color-interpolation-filters", "sRGB");
    var transfer = document.createElementNS(ns, "feComponentTransfer");
    var funcA = document.createElementNS(ns, "feFuncA");
    funcA.setAttribute("type", "linear");
    funcA.setAttribute("slope", "1");
    funcA.setAttribute("intercept", "0");
    transfer.appendChild(funcA);
    filter.appendChild(transfer);
    svg.appendChild(filter);
    var parent = document.body || document.documentElement;
    if (!parent) return null;
    parent.appendChild(svg);
    Sparticles._trailFilterNode = funcA;
    return funcA;
  }
  function trailFilterWorks() {
    if (Sparticles._trailFilter != null) return Sparticles._trailFilter;
    Sparticles._trailFilter = false;
    try {
      var funcA = trailFilterNode();
      if (!funcA) return false;
      var canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      var ctx = canvas.getContext("2d");
      var buffer = document.createElement("canvas");
      buffer.width = 32;
      buffer.height = 32;
      var bctx = buffer.getContext("2d");
      if (!ctx || !bctx || typeof ctx.getImageData !== "function") return false;
      var paint = function paint(alpha) {
        var img = ctx.createImageData(32, 32);
        for (var i = 0; i < img.data.length; i += 4) {
          img.data[i] = 255;
          img.data[i + 3] = alpha;
        }
        ctx.putImageData(img, 0, 0);
      };
      var step = function step() {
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
      var mid = step();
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
    var funcA = Sparticles._trailFilterNode;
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
    var buffer = instance._trailBuffer;
    if (!buffer) {
      buffer = instance._trailBuffer = document.createElement("canvas");
      instance._trailBufferCtx = buffer.getContext("2d");
      instance._trailBufferCtx.imageSmoothingEnabled = false;
    }
    if (buffer.width !== width || buffer.height !== height) {
      buffer.width = width;
      buffer.height = height;
    }
    var bctx = instance._trailBufferCtx;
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
  Sparticles.prototype.fadeForTrail = function () {
    var ctx = this.ctx;
    var width = this.width;
    var height = this.height;
    var fade = this.settings.trailOpacity;
    if (!(fade >= 0)) {
      fade = 0;
    } else if (fade > 1) {
      fade = 1;
    }
    var composition = this.settings.composition || "source-over";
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
    var step = this.dt > 0 ? this.dt : TRAIL_FADE_INTERVAL;
    var steps = step / TRAIL_FADE_INTERVAL;
    var keep = Math.pow(1 - fade, steps);
    this._trailBias = (this._trailBias || 0) + TRAIL_ALPHA_BIAS * steps;
    var bias = 0;
    if (this._trailBias >= TRAIL_ALPHA_BIAS - 1e-8) {
      bias = this._trailBias;
      this._trailBias = 0;
    }
    var faded = false;
    if (bias > 0 && applyTrailFilter(keep, -bias)) {
      var buffer = trailFadeBuffer(this, width, height);
      var smooth = ctx.imageSmoothingEnabled;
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
      var erase = 1 - keep;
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
  Sparticles.use = function (plugin) {
    if (!plugin || typeof plugin.name !== "string") {
      return Sparticles;
    }
    var list = Sparticles._plugins;
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === plugin.name) {
        return Sparticles;
      }
    }
    list.push(plugin);
    list.sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
    return Sparticles;
  };

  /**
   * Turn on plugins whose `enabled` check passes.
   * Registered-but-disabled plugins stay off this instance.
   */
  Sparticles.prototype.bindModules = function () {
    this.modules = null;
    this.flowing = false;
    this.stamping = false;
    this.spriting = false;
    this.sortBySize = false;
    this.pulsing = false;
    this.flowPad = 0;
    var list = Sparticles._plugins;
    if (!list || !list.length) {
      return this;
    }
    var active = [];
    for (var i = 0; i < list.length; i++) {
      var plugin = list[i];
      if (plugin.enabled && !plugin.enabled(this.settings)) {
        continue;
      }
      var defaults = plugin.defaults;
      if (defaults) {
        for (var key in defaults) {
          if (Object.prototype.hasOwnProperty.call(defaults, key) && this.settings[key] === undefined) {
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
    for (var _i3 = 0; _i3 < active.length; _i3++) {
      if (active[_i3].create) {
        active[_i3].create(this);
      }
    }
    return this;
  };

  /**
   * Run a hook. Returns false when a handler returns false.
   */
  Sparticles.prototype.hook = function (name, particle) {
    var mods = this.modules;
    for (var i = 0; i < mods.length; i++) {
      var fn = mods[i][name];
      if (fn && fn(particle) === false) {
        return false;
      }
    }
  };

  /**
   * First handler result other than undefined.
   * Recycle uses this so "hold" and false stay distinct.
   */
  Sparticles.prototype.hookResult = function (name, particle) {
    var mods = this.modules;
    for (var i = 0; i < mods.length; i++) {
      var fn = mods[i][name];
      if (!fn) {
        continue;
      }
      var result = fn(particle);
      if (result !== undefined) {
        return result;
      }
    }
  };

  return Sparticles;

})();
