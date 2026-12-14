<script>
  import { options } from "../lib/options.js";

  let { option, values = [] } = $props();

  function commit(event) {
    const next = event.currentTarget.value;
    options.update((current) => {
      current[option] = next;
      return current;
    });
  }
</script>

<div class="list">
  <select value={$options[option]} onchange={commit}>
    {#each values as value}
      <option {value}>{value}</option>
    {/each}
  </select>
</div>
