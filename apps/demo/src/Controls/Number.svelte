<script>
  import { options } from "../lib/options.js";

  let { labelId = "", option, min = 0, max = 100, step = 1 } = $props();

  let value = $derived($options[option]);

  function commit(event) {
    const next = Number(event.currentTarget.value);
    if (Number.isNaN(next)) {
      return;
    }
    options.update((current) => {
      current[option] = next;
      return current;
    });
  }
</script>

<div class="number">
  <div class="range-holder">
    <div class="range-bg"></div>
    <div class="range-fill" style="width: {((value - min) * 100) / (max - min)}%;"></div>
    <input
      class="range"
      type="range"
      {value}
      {min}
      {max}
      {step}
      id="{labelId}-control"
      oninput={commit} />
  </div>

  <div class="text-holder">
    <input class="text" type="number" {value} {min} {max} {step} id="{labelId}-input" oninput={commit} />
  </div>
</div>

<style>
  .number {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .range-holder {
    position: relative;
  }

  .range-bg,
  .range-fill {
    position: absolute;
    top: 0px;
    height: 18px;
    background: #444;
    width: 100%;
    border-radius: 2px;
    max-width: 100%;
  }

  .range-fill {
    background: aquamarine;
    border-right: 1px solid aquamarine;
  }

  .text-holder {
    width: 60px;
    margin-left: 5px;
  }

  .text,
  .range {
    width: 100%;
  }

  .range {
    appearance: none;
    padding: 0;
  }

  .text {
    text-align: right;
  }
</style>
