# Roadmap

Finished items stay listed. The rest is not scheduled.

## Walk-through: build a plugin (parallax blur)

Done. [Build a plugin](packages/sparticles/build-a-plugin.md) walks through parallax blur from an empty object up to the file that ships.

Status: done.

## Global direction force

Change speed and direction while particles are already on the canvas. A gust, a slower pace, or a new heading reaches every particle. The same canvas stays in place.

Speed and direction become one shared force. Each particle still builds its motion from that force:

- Parallax scales the shared speed by that particle's size.
- Drift, chaos, and the flow field take their heading from the shared direction.
- A particle spawned from a point still moves outward.

Today a particle copies speed and direction into its velocity when it appears, and again when it wraps. A later change reaches only the next spawn. After this, a new speed or direction reaches particles that are already moving. Each particle keeps its own size scale, variance, and wander.

A live change eases in. The ease lasts a set time divided by that particle's speed, and that speed comes from the shared speed. A fast particle arrives at the new heading or pace quickly. A slow particle takes longer.

A plugin can drive that force: a minimum and maximum speed, a minimum and maximum direction, and a pace that swings or jumps at random. The force lives in the base, because every particle already uses speed and direction. The swing stays a plugin. With it off, the frame path stays clear.

When this is picked up:

- Setting speed or direction eases living particles toward the new value. The ease is a set time divided by each particle's speed. New particles use the force as it stands.
- Chaos remembers the heading from spawn. That memory follows the new force, so particles hold the new heading. After a bounce, the particle keeps the reflected heading.
- Parallax, variance, drift, and the flow field keep the same relationship to the shared force.
- Ship the swing as its own plugin, with a harness control. Add a demo control if it belongs on sparticlesjs.dev, and a changelog note under Unreleased.

Status: not started.
