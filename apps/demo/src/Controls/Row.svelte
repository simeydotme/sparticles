<script>
  import StringField from "./String.svelte";
  import CharactersField from "./Characters.svelte";
  import NumberField from "./Number.svelte";
  import List from "./List.svelte";
  import Color from "./Color.svelte";
  import BooleanField from "./Boolean.svelte";
  import { rowDetails } from "../lib/details.js";

  let { name = "", option, type = "", props = {}, children } = $props();

  let key = $derived(option ?? name);
  let labelId = $derived(name.replace(" ", "-").toLowerCase());
  let detail = $derived(rowDetails[name]);
</script>

<label class="row" id="{labelId}-row" for="{labelId}-control">
  <div class="label" id="{labelId}-label" title={detail}>{name}</div>

  {#if type === "number"}
    <NumberField option={key} {labelId} {...props} />
  {:else if type === "list"}
    <List option={key} {labelId} {...props} />
  {:else if type === "color"}
    <Color option={key} {labelId} {...props} />
  {:else if type === "string"}
    <StringField option={key} {labelId} {...props} />
  {:else if type === "characters"}
    <CharactersField option={key} {labelId} {...props} />
  {:else if type === "boolean"}
    <BooleanField option={key} {labelId} {...props} />
  {/if}

  {@render children?.()}
</label>

<style>
  .row {
    padding: 2px 5px;
    display: flex;
    gap: 10px;
    align-items: center;
    border-top: 1px solid #333;
    background: #1a1a1a;
  }

  .label {
    width: 104px;
    flex: 0 0 auto;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
</style>
