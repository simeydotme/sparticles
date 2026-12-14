<script>
  import { fade } from "svelte/transition";
  import tick from "../assets/tick.svg?raw";
  import { options } from "../lib/options.js";

  let { option, labelId = "" } = $props();

  function commit(event) {
    const checked = event.currentTarget.checked;
    options.update((current) => {
      current[option] = checked;
      return current;
    });
  }
</script>

<div class="boolean">
  <label class="check-holder">
    {#if $options[option]}
      <span transition:fade={{ duration: 100 }}>
        {@html tick}
      </span>
    {/if}
    <input
      class="check"
      type="checkbox"
      id="{labelId}-control"
      checked={!!$options[option]}
      onchange={commit} />
  </label>
</div>

<style>
  .check-holder {
    position: relative;
    display: inline-block;
  }

  .check-holder span {
    fill: aquamarine;
    position: absolute;
    left: 0;
    top: 0;
    transform: translate(24%, 12%);
    width: 1.4em;
    height: 1.4em;
    z-index: 1;
    pointer-events: none;
  }

  .check {
    text-align: right;
  }
</style>
