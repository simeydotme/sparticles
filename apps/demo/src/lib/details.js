// Map option names to human-friendly hint text.
// These hints are based on the Sparticles README options documentation.

export const rowDetails = {
  count:
    "Number of particles visible at once. Higher values look denser but can hurt performance (e.g. 50 for subtle sparkle, 500+ for heavy snow).",
  composition:
    "Canvas blend mode for how particles draw over each other. Anything other than 'source-over' can cause performance degradation.",
  direction:
    "Base travel direction in degrees (0 = up, 90 = right, 180 = down, 270 = left). Ignored when spawnFromPoint is enabled.",
  speed:
    "Base movement speed for all particles. 0 keeps them still (with only variance moving them); higher values move faster across the screen.",
  parallax:
    "How much particle speed varies with size to give a depth effect. 0 disables it; around 50 gives a strong near/far effect, 100 is very pronounced.",
  parallaxBlur:
    "Blur in pixels on the largest particle. The smallest stays sharp. 0 is off. parallax is the speed control. Prepared once per size, so the frame stays a plain draw. A wide size range uses more memory.",
  parallaxAlpha:
    "Alpha multiplier for the largest particle, used while parallax blur is on. The smallest keeps the alpha from min/max/speed/variance, then this size factor is applied. 1 leaves the fade alone. Sizes in between are linear.",
  drift:
    "Sideways wave perpendicular to each particle's travel. Each particle has its own phase, so they don't sway in step. Chaos is a wander, not this wave.",
  xVariance:
    "Random scattering on the canvas X axis. 0 means all particles move in the same direction; higher values make motion more scattered or floaty.",
  yVariance:
    "Random scattering on the canvas Y axis. Combine with low speed to get particles that gently wander instead of falling straight.",
  rotate:
    "Whether particles are allowed to spin. Turn off for simple dots/points, or on for stars, squares and images that should rotate. Align overrides this.",
  rotation:
    "Base spin speed for particles. 0 means no rotation; higher values spin faster but may look busy if too high.",
  align:
    "Aim the sprite along its path. Overrides rotate. Circles skip that rotation. Lines are drawn top to bottom, so they point along the path.",
  twinkle:
    "Use an alternate alpha pattern that makes particles 'twinkle'. Works best with higher alphaSpeed and alphaVariance.",
  alphaSpeed: "How quickly particle opacity changes over time. 0 disables alpha animation.",
  alphaVariance:
    "Randomness in each particle’s alpha change rate. 0 makes all particles fade the same way; higher values add more variation in flicker.",
  minAlpha:
    "Minimum opacity particles can reach. Lower values keep them invisible longer between fades; must be lower than maxAlpha.",
  maxAlpha:
    "Maximum opacity particles can reach. Higher values keep them bright and visible longer; must be higher than minAlpha.",
  minSize:
    "Smallest particle size in pixels. Together with maxSize this defines the size range; equal min/max makes all particles uniform.",
  maxSize:
    "Largest particle size in pixels. Larger values make particles more prominent and can emphasize parallax and glow effects.",
  style:
    "Draw style for particles: 'fill' for solid shapes, 'stroke' for outlines, or 'both' to randomly mix filled and stroked particles.",
  bounce:
    "Whether particles bounce off the canvas edges instead of wrapping around. Ignored while a flow field is on. With chaos, the saved heading updates on each bounce.",
  glow: "Glow or shadow size around each particle. 0 disables glow; higher values give a stronger halo but cost some performance. Increasing Glow will shrink the particles, so increase the Min/Max particle Size to compensate.",
  color:
    "Particle color or palette. Use a CSS color string, an array of colors for multi-colored particles, or 'random' to let Sparticles generate colors.",
  shape:
    "Particle shape or array of shapes (e.g. 'circle', 'square', 'star', 'image', 'character'). Arrays randomly pick a shape per particle; 'image' uses imageUrl; 'character' uses characters.",
  imageUrl:
    "Image URL or array of URLs for particles when shape includes 'image'. Images should be square (1:1) for best results.",
  characters:
    "Glyphs to draw when shape includes 'character'. Each item keeps only its first character. Drawn in the system font and tinted like an image.",
  spawnFromPoint:
    "If true, particles spawn inside a circle at the configured locations and move radially outward. Direction is ignored. Pulse needs this. The flow field stays off.",
  spawnArea:
    "Size of the spawn circle as a percentage of canvas width when spawnFromPoint is true. e.g. 20 = tight core, 80 = wide diffuse area.",
  spawnLocations:
    "One or more [x, y] origins as % of canvas width/height (0–100). Particles round-robin between locations when spawnFromPoint is on, e.g. [[25,50],[75,50]] for two horizontal spawners.",
  staggerSpawn:
    "Staggers the initial particle spawns over this many seconds instead of spawning all particles at once, reduces the 'burst' effect. Pulse uses its own clock and does not also hold particles for this.",
  trails:
    "Particles leave a streak. Off by default. Costs a second canvas, so leave it off when you don't need it.",
  trailOpacity:
    "How quickly the streak fades, from 0 to 1. 0.01 is a long trail, 0.08 is the default, 0.2 is short, 1 clears every paint. 0 leaves the frame untouched.",
  chaos:
    "Per-particle wander, 0–100. 0 is off. Around 35 still holds a heading; 60–70 lets paths roam. This is not the drift wave.",
  flowField:
    "Bend particles that are already travelling in direction. Each new instance is a different current. Stays off with spawn from a point or pulse. Bounce is ignored.",
  flowAdherence:
    "How far the flow field may bend a particle, 0–100. Default 40. The same number bends less than it used to; raise it if the stream looks too straight.",
  pulse:
    "Emit particles in waves, then wait. Only runs with spawn from a point. count is how many particles are in one wave. Particles that leave stay gone until a later pulse.",
  pulseDuration:
    "Length of one pulse, in seconds. It rises over the first quarter and falls over the other three.",
  pulseInterval: "Quiet gap after a pulse, in seconds, before the next rise. The unspent wave is dropped during the gap.",
};
