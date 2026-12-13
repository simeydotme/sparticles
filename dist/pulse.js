/**!
 * Sparticles - Lightweight, High Performance Particles in Canvas
 * @version 2.3.0
 * @license MPL-2.0
 * @author simeydotme <simey.me@gmail.com>
 * @website http://sparticlesjs.dev
 * @repository https://github.com/simeydotme/sparticles.git
 */

var SparticlesPulse = (function (exports, Sparticles) {
  'use strict';

  Sparticles = Sparticles && Object.prototype.hasOwnProperty.call(Sparticles, 'default') ? Sparticles['default'] : Sparticles;

  /**
   * Emission envelope for one pulse.
   * The rise is the first quarter of `duration`; the fall is the other three
   * quarters, so the ramp down lasts three times as long as the ramp up.
   * `interval` is silence after the fall, before the next rise.
   * @returns {Number} 0..1
   */

  function pulseEnvelope(time, duration, interval) {
    var span = duration + interval;

    if (span <= 0 || duration <= 0) {
      return 0;
    }

    var t = time % span;

    if (t < 0) {
      t += span;
    }

    if (t >= duration) {
      return 0;
    }

    var rise = duration * 0.25;

    if (t <= rise) {
      return rise === 0 ? 1 : t / rise;
    }

    return 1 - (t - rise) / (duration - rise);
  }
  /**
   * Only runs with spawnFromPoint. Away from a point, releasing a parked
   * particle makes it appear in the middle of the canvas.
   * Particles already moving keep going when the rate falls. A particle
   * that leaves is parked and is not placed again until a later rise.
   * `count` is how many that rise emits, and the size of the pool.
   */

  var pulse = {
    name: "pulse",
    order: 0,
    defaults: {
      pulseDuration: 2,
      pulseInterval: 2
    },
    enabled: function enabled(settings) {
      return settings.pulse === true && !!settings.spawnFromPoint;
    },
    create: function create(instance) {
      instance.pulsing = true;
      instance.pulseBudget = 0;
    },
    tick: function tick(instance) {
      var settings = instance.settings;
      var duration = settings.pulseDuration;

      if (!duration) {
        instance.pulseBudget = 0;
        return;
      }

      var rate = pulseEnvelope(instance.time, duration, settings.pulseInterval || 0); // A quiet gap drops whatever was not emitted. Otherwise a pulse that
      // fired while every particle was still in the air banks a full wave,
      // and the next particle to leave respawns immediately.

      if (rate <= 0) {
        instance.pulseBudget = 0;
        return;
      } // Clamp the step so a backgrounded tab cannot dump a whole wave in one frame.


      var dt = Math.min(instance.dt || 0, 0.05); // Integral of the envelope over `duration` is 0.5 * duration,
      // so one pulse releases about `count` particles.

      var perSecond = settings.count / (0.5 * duration);
      instance.pulseBudget += rate * perSecond * dt;

      if (instance.pulseBudget > settings.count) {
        instance.pulseBudget = settings.count;
      }
    },
    ready: function ready(particle) {
      if (particle.forceSpawn) {
        return;
      }

      particle.dormant = true;
      particle.alpha = 0;
    },
    gate: function gate(particle) {
      if (!particle.dormant) {
        return;
      }

      if (particle.parent.pulseBudget >= 1) {
        particle.parent.pulseBudget -= 1;
        particle.forceSpawn = true;
        particle.dormant = false; // Pulse is the emission clock; don't also hold the particle for staggerSpawn.

        particle.hasSpawned = true;
        particle.setup();
        particle.init();
        particle.forceSpawn = false;
        return;
      }

      particle.alpha = 0;
      return false;
    },
    recycle: function recycle(particle) {
      particle.dormant = true;
      particle.alpha = 0;
      return false;
    }
  };

  if (!Sparticles || !Sparticles.use) {
    throw new Error("Load sparticles before the pulse plugin.");
  }

  Sparticles.use(pulse);

  exports.default = pulse;
  exports.pulseEnvelope = pulseEnvelope;

  return exports;

}({}, Sparticles));
