# Plugins

Pulse, chaos, the flow field, and parallax blur ship as separate files. The base bundle does not import them. You register what you want with `Sparticles.use` before `new Sparticles`. If nothing is registered, or nothing is enabled for that instance, `instance.modules` stays `null` and the frame keeps the original update path.

This page covers the shipped plugins briefly, then how to write your own.

## Using a shipped plugin

```js
import Sparticles from "sparticles";
import chaos from "sparticles/chaos";

Sparticles.use(chaos);

new Sparticles(node, { chaos: 35 });
```

On a plain script page, load `dist/sparticles.js` first, then the plugin file (`dist/chaos.js`, `dist/pulse.js`, `dist/flow-field.js`, or `dist/parallax-blur.js`). Those IIFE builds call `Sparticles.use` themselves.

| plugin        | import                     | what it does                            |
| ------------- | -------------------------- | --------------------------------------- |
| pulse         | `sparticles/pulse`         | emit waves from `spawnFromPoint`        |
| chaos         | `sparticles/chaos`         | wander each particle's velocity         |
| flow field    | `sparticles/flow-field`    | shared noise current around `direction` |
| parallax blur | `sparticles/parallax-blur` | one baked blur per size                 |

How pulse, chaos, and the flow field feel next to [drift](README.md#motion) is in the README motion section. Option details are under [plugins](README.md#plugins).

## Writing your own

A plugin is a plain object. Give it a `name`, register it once, and optionally opt in with `enabled` and `defaults`.

```js
import Sparticles from "sparticles";

const wobble = {
  name: "wobble",
  order: 15,
  defaults: {
    wobble: 0,
  },
  enabled(settings) {
    return settings.wobble > 0;
  },
  setup(particle) {
    particle.wobblePhase = Math.random() * Math.PI * 2;
  },
  influence(particle) {
    const amount = particle.settings.wobble / 100;
    particle.dx += Math.sin(particle.wobblePhase + particle.frame * 0.05) * amount;
  },
};

Sparticles.use(wobble);

new Sparticles(node, { wobble: 40 });
```

### Register

```js
Sparticles.use(plugin);
```

Call this before `new Sparticles`. Registration is global and idempotent by `plugin.name`. Lower `order` runs first. The shipped ones are pulse `0`, flow field `10`, chaos `20`, and parallax blur `30`. The field coaxes before chaos peels off, and pulse can claim a recycle first. `30` only sorts the registry.

### What turns a plugin on

On each new instance, `bindModules` walks the registered list:

1. If `enabled(settings)` is present and returns false, that plugin stays off this instance.
2. Otherwise `defaults` are copied onto `settings` only for keys that are still `undefined`.
3. If at least one plugin is active, `instance.modules` is that list and each one's `create(instance)` runs once.

A plugin that is loaded but turned off (`pulse: false`, `chaos: 0`, `flowField: false`, `parallaxBlur: 0`) must stay off the hot path. Return false from `enabled` for that.

### Hooks

Hooks are methods on the plugin object. Skip any you do not need.

| hook                  | when                                                                             | notes                                                                                                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create(instance)`    | once after the plugin is bound                                                   | set flags, bake data, allocate buffers                                                                                                                                                             |
| `prerender(instance)` | once the sharp sprites exist, before particles are created                       | prepare pictures here. A late image load can call it again                                                                                                                                         |
| `setup(particle)`     | end of each particle `setup`, including recycles                                 | good place for per-particle state                                                                                                                                                                  |
| `ready(particle)`     | end of particle `init`                                                           | first placement is done                                                                                                                                                                            |
| `resize(instance)`    | after the canvas size changes, before particles are reset                        |                                                                                                                                                                                                    |
| `tick(instance)`      | once per frame, after `dt` and `time` advance                                    | before clear / fade and before particles update                                                                                                                                                    |
| `gate(particle)`      | start of particle `update`                                                       | return `false` to skip the rest of that update                                                                                                                                                     |
| `alpha(particle)`     | after the fade/twinkle has written `particle.alpha`                              | scale `particle.drawAlpha`. Leave `particle.alpha` alone, or the next frame's min/max fade reads the multiplied value                                                                              |
| `influence(particle)` | during position update, before bounce / off-canvas                               | change `dx` / `dy` only                                                                                                                                                                            |
| `bounced(particle)`   | after a bounce has reversed velocity                                             | retarget any heading you stored                                                                                                                                                                    |
| `recycle(particle)`   | when the particle is off-canvas                                                  | see below                                                                                                                                                                                          |
| `sprite(particle)`    | while this sprite is drawn, only when a bound plugin has `sprite`                | return `{ canvas, pad }` to draw that picture 1:1, or `undefined` to keep the shared sprite. `pad` is the halo around the size                                                                     |
| `stamp(particle)`     | while this sprite is drawn, after `sprite`, only when a bound plugin has `stamp` | return a CSS filter, or `undefined` to leave the draw alone. The filter is in screen pixels and runs for every particle, every frame. Bake a `sprite` when the look does not change between frames |
| `paint(instance)`     | after particles are drawn                                                        | debug overlays only                                                                                                                                                                                |

`hook` runs every handler. If any returns `false`, the call returns `false` (used by `gate`).

`hookResult` returns the first result that is not `undefined` (used by `recycle`, `sprite`, and `stamp`).

### Recycle

When a particle leaves the canvas, the default is to wrap it to the opposite edge. A plugin can change that through `recycle`:

- return `undefined` (or omit the hook) to leave the default wrap
- return `false` to consume the recycle (you placed or parked the particle; no wrap)
- return `"hold"` to keep integrating off-canvas this frame

Pulse parks leavers with `false`. The flow field returns `"hold"` while a particle is still near the pad, then places it on an inflow and returns `false`.

### Instance fields plugins often use

| field                                | meaning                                      |
| ------------------------------------ | -------------------------------------------- |
| `instance.settings`                  | options for this instance                    |
| `instance.dt`                        | seconds since the last frame                 |
| `instance.time`                      | seconds since start                          |
| `instance.ctx` / `instance.canvas`   | drawing surface                              |
| `instance.width` / `instance.height` | canvas size                                  |
| `instance.sparticles`                | the particle list                            |
| `particle.px` / `particle.py`        | position                                     |
| `particle.dx` / `particle.dy`        | velocity                                     |
| `particle.dormant`                   | skip render when true (pulse parks this way) |
| `particle.parent`                    | the Sparticles instance                      |

You can hang your own fields on the instance or particle (`instance.flowGrids`, `particle.chaosT`, and so on). Prefer names that will not collide with the core.

### Keep the base cheap

- Prefer `enabled` so a loaded-but-off plugin never joins `modules`.
- Do heavy work in `create` or on recycle, not every frame in `influence` if you can avoid it.
- `paint` is for debug. Users pay for it every frame while the plugin is on.
- `stamp` is a canvas filter on that sprite, every frame. Blur is too expensive there. Prepare the pictures in `prerender` and return them from `sprite`.
- Do not import the core into the core. Optional behaviour belongs in its own file.

### Reference implementations

| file                          | useful for                                                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `src/plugins/pulse.js`        | `gate`, budgeted emission, `recycle` that parks                                                                                           |
| `src/plugins/chaos.js`        | `influence` + `bounced` heading                                                                                                           |
| `src/plugins/flowField.js`    | `create` bake, `tick`, `recycle` hold / place, `paint` debug                                                                              |
| `src/plugins/parallaxBlur.js` | `prerender` + `sprite`, one prepared picture per size. [Build a plugin](build-a-plugin.md) also shows why a `stamp` blur is the slow path |

The hook list also lives as a comment on `Sparticles.use` in `src/sparticles.js`.
