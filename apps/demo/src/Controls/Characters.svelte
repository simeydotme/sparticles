<script>
  import { options } from "../lib/options.js";

  let { option } = $props();

  function display(value) {
    if (Array.isArray(value)) {
      return value.join("");
    }
    return value ?? "";
  }

  function commit(event) {
    const text = String(event.currentTarget.value || "").replace(/[\s,]+/g, "");
    const next = [];
    Array.from(text).forEach((character) => {
      if (character && next.indexOf(character) === -1) {
        next.push(character);
      }
    });
    options.update((current) => {
      current[option] = next;
      return current;
    });
  }
</script>

<div class="string">
  <div class="text-holder">
    <input class="text" type="text" value={display($options[option])} oninput={commit} />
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
