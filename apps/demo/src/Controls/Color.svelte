<script>
  import { options } from "../lib/options.js";

  let { option, index } = $props();

  let swatch = $derived($options[option][index]);

  function commit(event) {
    const next = event.currentTarget.value;
    options.update((current) => {
      const colors = current[option].slice();
      colors[index] = next;
      current[option] = colors;
      return current;
    });
  }
</script>

<div class="color">
  <div class="text-holder">
    <input class="text-input" type="text" value={swatch} oninput={commit} />
  </div>

  <label class="color-holder">
    <input class="color-input" type="color" value={swatch === "random" ? "#ffffff" : swatch} oninput={commit} />
    {#if swatch === "random"}
      <span class="color-output random"></span>
    {:else}
      <span class="color-output" style="background-color: {swatch};"></span>
    {/if}
  </label>
</div>

<style>
  .color {
    display: flex;
    align-items: center;
    justify-content: end;
  }

  .text-holder,
  .color-holder {
    margin-left: 5px;
    display: flex;
    align-items: center;
    position: relative;
  }

  .text-input {
    width: 100%;
    text-align: right;
  }

  .color-input {
    padding: 0;
    width: 2.2em;
    height: 1.7em;
    opacity: 0;
    display: inline-block;
  }

  .color-output {
    position: absolute;
    top: 0;
    left: -1px;
    right: -1px;
    bottom: 0;
    border-radius: 3px;
    background: transparent;
    margin-right: 4px;
    pointer-events: none;
  }

  .random {
    background-color: transparent;
    background-image: linear-gradient(-190deg, blue, cyan 15%, violet, fuchsia, orange, lime 85%, green);
  }
</style>
