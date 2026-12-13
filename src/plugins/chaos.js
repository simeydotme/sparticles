import Sparticles from "sparticles";

function length(x, y) {
  return Math.sqrt(x * x + y * y);
}

/**
 * Per-particle wander around the current velocity.
 * Drift is a regular sideways step, out of phase on each particle.
 * Chaos is the other motion: a wander that does not settle back onto
 * that wave. Runs after the flow field (order 20 vs 10), so the wander is
 * what pulls a particle off a flow line.
 */
const chaos = {
  name: "chaos",
  order: 20,
  enabled(settings) {
    return settings.chaos > 0;
  },
  setup(particle) {
    particle.chaosT = Math.random() * Math.PI * 2;
    particle.chaosOmega = 0.012 + Math.random() * 0.028;
    particle.chaosPhase = Math.random() * Math.PI * 2;
    particle.chaosAx = Math.random() * 2 - 1;
    particle.chaosAy = Math.random() * 2 - 1;
    particle.chaosBx = Math.random() * 2 - 1;
    particle.chaosBy = Math.random() * 2 - 1;
    particle.baseDx = particle.dx;
    particle.baseDy = particle.dy;
    // spawnFromPoint writes the outward velocity after setup, inside init.
    // Capturing here would remember the global direction and pull the first
    // burst into one teardrop. The next influence copies the outward heading.
    particle.chaosAimed = !particle.settings.spawnFromPoint;
  },
  influence(particle) {
    const amount = particle.settings.chaos / 100;
    if (amount <= 0) {
      return;
    }
    if (!particle.chaosAimed) {
      particle.baseDx = particle.dx;
      particle.baseDy = particle.dy;
      particle.chaosAimed = true;
    }
    const dtScale = Math.min((particle.parent.dt || 0.016) * 60, 3);
    particle.chaosT += particle.chaosOmega * dtScale;
    const t = particle.chaosT;
    const phase = particle.chaosPhase;
    const ax = Math.sin(t) * particle.chaosAx + Math.sin(t * 0.47 + phase) * particle.chaosBx;
    const ay =
      Math.cos(t * 0.79 + phase) * particle.chaosAy +
      Math.sin(t * 1.13 + phase * 0.5) * particle.chaosBy;
    const steer = length(particle.dx, particle.dy) || particle.getDelta() || 0.4;
    const accel = steer * 0.08 * amount;
    particle.dx += ax * accel;
    particle.dy += ay * accel;
    // Without a flow field, ease back toward the heading captured at spawn
    // so chaos curls around it. From a point, that heading is the outward
    // angle; `direction` is not used. With a flow field, the field's own
    // coax is that restoring force.
    if (!particle.parent.flowing) {
      const memory = 0.04 * (1 - amount * 0.65);
      particle.dx += (particle.baseDx - particle.dx) * memory;
      particle.dy += (particle.baseDy - particle.dy) * memory;
    }
    const mag = length(particle.dx, particle.dy);
    const cap = steer * (1 + amount * 0.45);
    if (mag > cap && mag > 0) {
      const scale = cap / mag;
      particle.dx *= scale;
      particle.dy *= scale;
    }
  },
  bounced(particle) {
    // The wander eases back toward the heading captured at spawn. After a
    // bounce that heading has to match the reflected velocity, or the
    // next frames steer the particle back into the edge it just left.
    const base = length(particle.baseDx, particle.baseDy);
    const vel = length(particle.dx, particle.dy);
    if (base <= 0 || vel <= 0) {
      particle.baseDx = particle.dx;
      particle.baseDy = particle.dy;
      return;
    }
    particle.baseDx = (particle.dx / vel) * base;
    particle.baseDy = (particle.dy / vel) * base;
  },
};

if (!Sparticles || !Sparticles.use) {
  throw new Error("Load sparticles before the chaos plugin.");
}

Sparticles.use(chaos);

export default chaos;
