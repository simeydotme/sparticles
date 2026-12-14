<script>
  import { options } from "../lib/options.js";

  let { option } = $props();

  function commit(event) {
    const next = event.currentTarget.value;
    options.update((current) => {
      current[option] = next;
      return current;
    });
  }
</script>

<div class="string">
  <div class="text-holder">
    <input class="text" type="text" value={$options[option] ?? ""} oninput={commit} />
  </div>
</div>

<style>
  .string {
    display: flex;
    align-items: center;
  }

  .text-holder {
    width: 160px;
    margin-left: 5px;
  }

  .text {
    width: 100%;
    text-align: right;
  }
</style>
