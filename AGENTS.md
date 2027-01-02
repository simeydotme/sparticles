# Sparticles

Small, fast canvas particles for snow, sparkles, and stars. The base script is what every visitor downloads: few options, each one earning its place, and a frame that stays cheap on a phone. Optional behavior is a plugin in its own file.

## Commands

- `yarn` — install the library's dev dependencies. The demo has its own `apps/demo/package.json`; `yarn demo` installs that too.
- `yarn build` — write `dist/`. `packages/sparticles/dist` is a symlink to that folder. Examples load `dist/`, not `src/`.
- `yarn dev` — rebuild on change and serve http://localhost:5555/packages/sparticles/example/vanilla/vanilla.html (base library only).
- `yarn test` — same server, opens http://localhost:5555/packages/sparticles/example/test/test.html (reduced harness).
- `yarn test:logic` — pulse envelope, flow-field math, and a headless motion sim (wrap, bounce, align, chaos, pulse, flow). Imports `packages/sparticles/dist/`, so run `yarn build` first. Needs Node 18+.
- `yarn lint` — prettier on `packages/sparticles/src/**/*.js`, root `*.js`, and `packages/sparticles/*.js`.
- `yarn lint-check` — same files, `--check` only. CI uses this so a pull request fails when formatting drifts.
- `yarn demo` — build the library, copy `dist/` into the demo, and serve the site.
- `yarn demo:build` — production build of `apps/demo`. That build also builds the library first.
- `yarn demo:deploy` — run `apps/demo`'s `deploy` script. That builds the library, copies it into the demo, builds the site, and uploads a Netlify draft. It does not publish. Publish the draft from the Netlify admin.

## Layout

The library is `packages/sparticles`. The demo site is `apps/demo`. Root `README.md`, `USAGE.md`, and `PLUGINS.md` symlink to the copies in the library folder.

The root `package.json` is the published `sparticles` package. `main` and `exports` stay on `dist/`. Root `dist` holds the real build so a GitHub install can pack those files. `packages/sparticles/dist` and root `README.md` are symlinks. npm pack does not follow the README or USAGE links, so `prepack` copies the real `README.md`, `USAGE.md`, and `src/sparticles.js` into the tarball and `postpack` restores the symlinks. An install does not include `apps/` or `packages/sparticles/example`.

## What stays in the base

Add an option to `packages/sparticles/src/sparticles.js` and `packages/sparticles/src/sparticle.js` only when every user should pay for it. `align` is base: it reads velocity the core already has.

Pulse, chaos, and the flow field live in `packages/sparticles/src/plugins/` and build to `dist/<name>.mjs` plus `dist/<name>.js`. They are not imported by the core. Register with `Sparticles.use` before `new Sparticles`. The hook contract is the comment on `Sparticles.use` in `packages/sparticles/src/sparticles.js`.

With no enabled plugin, `instance.modules` stays null and the frame keeps the original update path. A plugin that is loaded but turned off (`pulse: false`, `chaos: 0`, `flowField: false`) must stay off that path.

Chaos is order 20 and the flow field is order 10, so chaos deviates after the field coaxes. Pulse is order 0 so it can take a particle that has left the canvas.

## Demos

`packages/sparticles/example/vanilla` is the smoke demo: default constructor, base bundle, no plugin scripts. Leave it that way.

`packages/sparticles/example/test` is the reduced case. A new or changed option or plugin gets a Tweakpane control in `packages/sparticles/example/test/test.js` in the same change. `yarn test` serves that page. Judge a visual change there after a build: move the control, watch the canvas. `yarn test:logic` does not cover rendering.

`example/esm`, `example/jquery`, `example/svelte`, and `example/sveltekit` (under `packages/sparticles/example`) follow the constructor and the import path. Update those when the constructor or the import path changes.

The public demo is `apps/demo`. It is not the smoke demo. A new option still gets a harness control. The demo's preset list and control panel should gain that option in the same change when the option is meant to be shown on sparticlesjs.dev.

## Builds

`packages/sparticles/rollup.config.js` builds `src/sparticles.js` to `dist/sparticles.esm.js`, `dist/sparticles.mjs` (package `main`), `dist/sparticles.js` (global `Sparticles`), and `dist/sparticles.min.js`. Plugin inputs are separate. They mark `sparticles` external, so the core is not copied into them. ESM plugins import `./sparticles.mjs` and call `Sparticles.use`. IIFE plugins expect the global and must be loaded after `sparticles.js`.

Babel targets live in `packages/sparticles/babel.config.js`. Match the syntax already in `src/`.

## Changelog

`CHANGELOG.md`, newest section on top. Library changes only: new and changed options, what to edit if the look or the units moved. Demo preset settings, photos, credits, and dock CSS in `apps/demo` never get an entry. A repo-level architectural shift is the only demo exception. Skip `packages/sparticles/example/test`. Skip implementation (filters, canvases, rounding, sample grids). Skip file lists. Version headings match `package.json` when you release. Until then, notes go under `Unreleased`. Match the voice of the current Unreleased / 1.1.0 entries.

Git tags are the version alone, `2.4.0`, not `v2.4.0`.

A release that only changes `apps/demo` or `packages/sparticles/example/test` is a patch. A minor bump is for a non-breaking library change. A major bump is for a breaking library change, or a significant design or architecture change.

## Gotchas

- `composition` other than `source-over` is expensive. Leave the default unless you are testing blend modes.
- `count` above a few hundred hurts phones. The harness can go higher; the default stays 50.
- `imageUrl` art must be square. An SVG root needs width and height, or the image fails to draw.
- `shape: "character"` draws `characters`. Each item keeps only its first character. Sprites are baked per color in the system font, like images. `style` does not apply.
- `spawnFromPoint` ignores `direction`. `spawnFromCenter` is an alias; when both are set, `spawnFromPoint` wins.
- `drift` is a sideways wave, perpendicular to travel. The setting is shared, but each particle has its own phase and a slightly different amount, so they don't sway in step. `chaos` is a wander, not that wave.
- `flowField` does not run with `spawnFromPoint` or `pulse`. It bends particles already moving in `direction`; it does not replace that heading. `flowAdherence` is a light coax. The field is six baked grids, crossfaded over time. The seed is chosen once in `create`, so each instance is a different current and a resize does not rebake. A recycle steps that particle onto the next grid. The first spawn uses `flowPad` too, on and off the canvas, or the first reset opens a gap. Bounce is off. Do not wrap to the opposite edge; that piles every particle into a reset loop. Recycle places them on an inflow, spread along that edge, or inside the canvas when no edge points in. Do not drop them on the sample points; that stacks a fast stream into a few columns. The harness **show fields** control draws each grid at half opacity.
- `trails` is base, off by default. On, with `trailOpacity` between 0 and 1, each frame multiplies the canvas alpha by its share of `1 - trailOpacity`. The full fraction is defined over `4/120` seconds and split across the paints in that window, so the streak matches at 60fps and 120fps and each stamp is a step fainter than the next. Do not hold the fade for the whole window; several stamps then share one alpha and fast particles ring. The per-frame multiply is a `destination-out` fill. Canvas alpha is 256 steps, so a multiply smaller than half a level sticks (about 6/255 at `0.08`, 2/255 at `0.2` on current Chrome and Edge, including a GPU-backed canvas). A `globalAlpha` blit only multiplies too. An SVG alpha filter subtracts that half-step once it has accumulated, which is what lets the floor reach 0. Composite modes cannot subtract. The spare canvas is only for that subtract. If the filter probe fails, the multiply still runs and the stain can remain. Do not paint a background color for the fade. `trailOpacity` of 0 leaves the frame untouched. `1` clears every paint. Off, the frame still `clearRect`s and does not allocate that canvas.
- Bounce reverses a component only when it is still moving into the edge. Chaos stores that heading as `baseDx`/`baseDy` and retargets it on the `bounced` hook. Flipping every overlapping frame, or leaving the old heading, pins the particle to the wall.
- Pulse runs only with `spawnFromPoint`. It rises over the first quarter of `pulseDuration` and falls over the other three quarters, then waits `pulseInterval`. `count` is the particles in one pulse. A particle that leaves stays parked until a later pulse emits it. Do not keep a budget across the quiet gap; that respawns the next leaver immediately. Particles already moving are not removed when the rate drops.
- With `spawnFromPoint`, `direction` is ignored. Chaos must wander around the outward heading, which is assigned after `setup`. Capturing velocity inside `setup` pulls the first burst into one teardrop.
- `align` overrides `rotate` and aims the sprite along `dx`/`dy` plus this frame's drift step. Circles skip that rotation.
- `yarn test:logic` reads `packages/sparticles/dist/`. A failing import there is a stale build until you have rebuilt. `yarn dev` / `yarn test` also rewrite `dist/` without minifying `sparticles.min.js`; run `yarn build` before publishing.
- The demo copies `dist` into `apps/demo/vendor` at the start of `yarn demo` and `yarn demo:build`. It does not depend on the npm package. `apps/demo/vendor` is generated.
