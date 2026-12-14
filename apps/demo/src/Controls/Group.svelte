<script>
  import { get } from "svelte/store";
  import { slide } from "svelte/transition";
  import chevron from "../assets/chevron.svg?raw";
  import { groups } from "../lib/groups.js";

  let { name, visible = false, children } = $props();

  // Captures the starting open state. After that, toggle owns it.
  // svelte-ignore state_referenced_locally
  const stored = get(groups)[name];
  // svelte-ignore state_referenced_locally
  let open = $state(stored === undefined ? visible : stored);

  function toggle() {
    open = !open;
    groups.update((current) => {
      current[name] = open;
      return current;
    });
  }
</script>

<section class="group">
  <button type="button" class="group-name" class:visible={open} onclick={toggle}>
    <span class="arrow">
      {@html chevron}
    </span>
    {name}
  </button>
  {#if open}
    <div class="group-content" transition:slide|local>
      {@render children?.()}
    </div>
  {/if}
</section>

<style>
  .group {
    width: 100%;
    text-align: left;
  }

  :global(.group .group) {
    padding-left: 3px;
  }

  .group-name {
    display: block;
    width: 100%;
    margin: 0;
    color: #bbb;
    fill: #888;
    background: black;
    position: relative;
    user-select: none;
    padding: 5px 8px;
    padding-left: 2.2em;
    transition: all 0.2s ease;
    border: none;
    border-top: 1px solid #222;
    border-radius: 0;
    box-shadow: none;
    font: inherit;
    text-align: left;
    min-height: 0;
    cursor: pointer;
  }

  .group-name:hover,
  .group-name:active,
  .group-name:focus {
    background: black;
    color: #bbb;
    border-color: #222;
  }

  .arrow {
    position: absolute;
    height: 14px;
    width: 14px;
    left: 5px;
    top: 50%;
    transform: translateY(-50%);
    transition: all 0.2s ease;
  }

  .visible .arrow {
    transform: translateY(-50%) rotate(90deg);
    left: 7px;
  }

  .visible,
  .visible:hover,
  .visible:active,
  .visible:focus {
    color: rgb(210, 255, 240);
    fill: rgb(210, 255, 240);
    background: black;
    padding-left: 2.8em;
  }
</style>
