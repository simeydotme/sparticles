<script>
  import { options } from "../lib/options.js";

  /** Index into options.spawnLocations */
  let { index, labelId = "" } = $props();

  const min = 0;
  const max = 100;

  function clamp(n) {
    if (Number.isNaN(n)) {
      return 0;
    }
    return Math.min(max, Math.max(min, n));
  }

  function setCoord(axis, event) {
    const raw = parseFloat(event.currentTarget.value);
    const v = clamp(raw);
    options.update((current) => {
      const locations = current.spawnLocations.map((pair) => pair.slice());
      locations[index][axis] = v;
      current.spawnLocations = locations;
      return current;
    });
  }
</script>

<div class="spawn-tuple">
  <label class="coord" for="{labelId}-x">x</label>
  <input
    class="text"
    id="{labelId}-x"
    type="number"
    {min}
    {max}
    step="0.1"
    value={$options.spawnLocations[index][0]}
    oninput={(event) => setCoord(0, event)} />
  <span class="sep" aria-hidden="true">×</span>
  <label class="coord" for="{labelId}-y">y</label>
  <input
    class="text"
    id="{labelId}-y"
    type="number"
    {min}
    {max}
    step="0.1"
    value={$options.spawnLocations[index][1]}
    oninput={(event) => setCoord(1, event)} />
</div>

<style>
  .spawn-tuple {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    flex: 1;
  }

  .coord {
    font-size: 9px;
    color: #888;
    text-transform: uppercase;
  }

  .sep {
    color: #555;
    user-select: none;
  }

  .text {
    width: 52px;
    text-align: right;
    font-family: inherit;
    font-size: 11px;
  }
</style>
