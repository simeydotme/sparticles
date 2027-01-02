# Change log

## 2.5.4

- `USAGE.md`, `PLUGINS.md`, and `build-a-plugin.md` ship in the package. Those docs, and the README, live at the repo root so GitHub and npm open the real files.

## 2.5.2

- The published files are rebuilt. Options are unchanged.

## 2.5.1

- GitHub installs pack the built `dist/` files again. The published paths are unchanged.

## 2.5.0

- added `character` as a `shape`. Set `characters` to the glyphs to draw. Each item keeps only its first character. The sprite is baked once per color in the system font, same as an image. `style` does not apply. An empty list draws `"*"`.

- `trails` fades on every frame. `trailOpacity` is still the fraction removed over 1/30s, split across the paints in that time, so a 60fps streak and a 120fps streak stay the same length. Taking the whole cut at the end of that window held several stamps at one alpha, which read as rings at higher speeds and shorter trails.

- added `parallaxBlur` (pixels, `0` is off). The largest particle is blurred by that many pixels. The smallest stays sharp. Sizes in between are linear. Each integer size is prepared once, and the frame draws those pictures. Smaller particles are painted behind larger ones, same as when `parallax` is on. Import `sparticles/parallax-blur`. `parallax` still changes speed.

- added `parallaxAlpha` (`1` leaves the fade alone) as an option of the `parallaxBlur` plugin. After a particle’s own alpha is set, the largest size is multiplied by that value. The smallest keeps its alpha. Sizes in between are linear. It applies only while `parallaxBlur` is on.

- a plugin can prepare pictures in `prerender` and return one from `sprite` for the particle being drawn. `stamp` can still return a CSS filter, and that filter is paid for every particle, every frame. `alpha` runs after the fade has written `particle.alpha`, and should scale `drawAlpha`. With none of those hooks bound, the draw path is unchanged.

## 2.4.0

- `glow` applies to image and SVG shapes. The halo matches the built-in shapes, and the image shrinks to leave room for it, same as a circle. A setup that already set `glow` on an image will start to show that halo.

## 2.3.1

- Options are unchanged. An install still gets the library files. The demo site stays in the repo.

## 2.3.0

- `line` particles are drawn top to bottom, so `align` points them along their path.

- [PLUGINS.md](PLUGINS.md) covers how to register your own plugin and what the hooks do.

- added `trails` (off by default). particles leave a streak behind them. `trailOpacity` (0–1, default `0.08`) is how quickly that streak fades: `0.01` is long, `0.2` is short, `1` is no trail. costs a bit extra, so leave it off if you don't need it.

- `flowField: true` bends particles already travelling in `direction`. each new instance is a different current. `flowAdherence` (default 40) is how far they may bend; the same number bends less than it used to, so bump it if the stream looks too straight. stays off with `spawnFromPoint` or pulse. bounce is ignored; particles can leave and come back.

- flow field no longer piles into a few columns after particles leave the canvas, and the opening frame isn't an empty band.

- added `chaos` (0–100). per-particle wander; import `sparticles/chaos`. `35` still holds a heading; `60`–`70` lets paths roam.

- bounce + chaos no longer stick particles to the wall.

- `align: true` aims the sprite along its path (overrides `rotate`). circles are unchanged.

- pulse, chaos, and the flow field are plugins (`sparticles/pulse`, `sparticles/chaos`, `sparticles/flow-field`). register with `Sparticles.use` before `new Sparticles`; skip the files you don't need.

- `pulse: true` only works with `spawnFromPoint`. `count` is how many particles in one wave. they leave and stay gone until the next pulse.

## 2.2.0

- **Naming update:** `spawnFromPoint` is now the preferred option name for location-based spawning. `spawnFromCenter` remains fully supported as a backward-compatible alias. If both are provided, `spawnFromPoint` takes precedence.

- **spawnLocations:** Replaced `spawnOffset` with `spawnLocations: [[x,y], ...]` for `spawnFromCenter` mode. Coordinates are now per-axis percentages in `0..100`, and particles are assigned to locations in round-robin order by particle index for even distribution. Invalid values fall back to `[[50,50]]` (center).

- **On-canvas spawn safety:** In `spawnFromCenter` mode, if a random spawn point would place a particle off-canvas, Sparticles now immediately re-rolls a new spawn point. If retries fail repeatedly, it falls back to the spawner origin (clamped inside canvas), ensuring particles always start on-canvas.

## 2.1.0

- **Drift:** Drift is now applied **perpendicular to every particle’s direction of travel** (derived from its velocity), not only when the global `direction` was roughly horizontal or vertical. So particles moving at any angle get the same side-to-side sway when `drift` and `speed` are set. No API changes; behavior is more consistent and predictable.

## 2.0.0

- **Rotation:** Particle spin is gentler for the same setting. A rotation value of 10 (or 20) now spins about half as fast as before, so the 0–20 range is easier to use without things looking too frantic. If you upgrade and your particles feel too slow, try doubling your `rotation` value.

- **Parallax:** Parallax is easier to control and no longer makes the whole scene much faster when you turn it up. Small particles move a bit slower and large ones a bit faster for a subtle depth effect, while the overall speed stays similar. It's off by default; use values like 10–50 for a noticeable effect. If you had parallax on in 1.x, try something like 10 or 20 to get a similar look.

- **Spawn from center:** You can have particles burst outward from the middle of the canvas. Set `spawnFromCenter: true` and they'll appear in a circle at the center and move outward. Use `spawnArea` to set the size of that starting circle as a percentage of the canvas width (0–90%, default 20). In this mode, `direction` is ignored; speed, drift, bounce, and fade-in still work as usual.

- **Staggered spawn:** When using spawn from center, you can spread out when particles first appear. Set `staggerSpawn` to a number of seconds (e.g. 2) and particles will appear one after another over that time instead of all at once. When they come back from the edges, they respawn right away with no extra delay.

- **spawnArea:** The option is now a **percentage of the canvas width** (0–90), default 20, instead of a pixel diameter. Values are clamped to 0–90. If you previously used a pixel value (e.g. 50), use a percentage instead (e.g. 10–25 for a small circle, depending on canvas size).

---

## 1.1.0

- shapes and images can now be used together in an array to mix basic shapes and custom images;
  ```js
  let mySparticles = new Sparticles( el, {

    shape: ["circle", "image"],
    imageUrl: "./snowflake.png"

  })
  ```

- fixed some performance / looping errors
- refactored/renamed a lot of prototype methods

- added the ability to write custom shapes in the off-chance that's
  better/easier than using a custom svg-image
  ```js
    // first make sure the Sparticles is ready in page.
    // then you can add a custom offScreenCanvas before initialising.
    Sparticles.prototype.offScreenCanvas.doge = function(style, color, canvas) {
      // code for custom shape here, access to "this" object
      // which is the Sparticles prototype.
    };
    // then initialise your sparticles instance with the custom shape
    let mySparticles = new Sparticles( el, { shape: "doge" });

  
  ```
