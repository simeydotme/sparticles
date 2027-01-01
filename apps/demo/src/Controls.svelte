<script>
  import { FolderOpen, Save } from "@lucide/svelte";
  import cross from "./assets/x.svg?raw";
  import Group from "./Controls/Group.svelte";
  import Row from "./Controls/Row.svelte";
  import SpawnLocation from "./Controls/SpawnLocation.svelte";
  import { rowDetails } from "./lib/details.js";
  import { enums } from "./lib/enums.js";
  import { options, patchOptions } from "./lib/options.js";
  import { selectPreset } from "./lib/session.js";

  let { onsave, onload } = $props();

  let resetPrompt = $state(false);
  let resetTimer;

  function reset() {
    if (!resetPrompt) {
      resetPrompt = true;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetPrompt = false;
      }, 2000);
      return;
    }
    clearTimeout(resetTimer);
    resetPrompt = false;
    selectPreset("none");
  }

  function addColor() {
    patchOptions((current) => {
      const colors = Array.isArray(current.color) ? current.color.slice() : [current.color];
      colors.push("#ffffff");
      current.color = colors;
    });
  }

  function removeColor(index) {
    patchOptions((current) => {
      const colors = current.color.slice();
      colors.splice(index, 1);
      current.color = colors.length ? colors : ["#ffffff"];
    });
  }

  function addSpawnLocation() {
    patchOptions((current) => {
      current.spawnLocations = current.spawnLocations.concat([[50, 50]]);
    });
  }

  function removeSpawnLocation(index) {
    patchOptions((current) => {
      if (current.spawnLocations.length < 2) {
        return;
      }
      const locations = current.spawnLocations.slice();
      locations.splice(index, 1);
      current.spawnLocations = locations;
    });
  }
</script>

<section class="controls">
  <div class="settings">
    <Group name="Settings" visible>
      <Row name="count" type="number" props={{ min: 1, max: 1000 }} />

      <Group name="Shape" visible>
        <Row name="shape" type="list" props={{ values: enums.shapes }} />
        {#if $options.shape === "image"}
          <Row name="imageUrl" type="string" />
        {/if}
        {#if $options.shape === "character"}
          <Row name="characters" type="characters" />
        {/if}
        <Row name="style" type="list" props={{ values: enums.styles }} />
        <Row name="minSize" type="number" props={{ min: 1, max: 100 }} />
        <Row name="maxSize" type="number" props={{ min: 1, max: 100 }} />
      </Group>

      <Group name="Animation">
        <Group name="Motion">
          <Row name="bounce" type="boolean" />
          <Row name="direction" type="number" props={{ min: 0, max: 360, step: 10 }} />
          <Row name="speed" type="number" props={{ min: 0, max: 100, step: 0.05 }} />
          <Row name="parallax" type="number" props={{ min: 0, max: 50, step: 0.1 }} />
          <Row name="drift" type="number" props={{ min: 0, max: 50, step: 0.1 }} />
          <Row name="xVariance" type="number" props={{ min: 0, max: 50, step: 0.1 }} />
          <Row name="yVariance" type="number" props={{ min: 0, max: 50, step: 0.1 }} />
        </Group>
        <Group name="Rotation">
          <Row name="align" type="boolean" />
          <Row name="rotate" type="boolean" />
          <Row name="rotation" type="number" props={{ min: 0, max: 20, step: 0.1 }} />
        </Group>
        <Group name="Alpha">
          <Row name="twinkle" type="boolean" />
          <Row name="minAlpha" type="number" props={{ min: -2, max: 2, step: 0.1 }} />
          <Row name="maxAlpha" type="number" props={{ min: -2, max: 2, step: 0.1 }} />
          <Row name="alphaSpeed" type="number" props={{ min: 0, max: 50, step: 0.1 }} />
          <Row name="alphaVariance" type="number" props={{ min: 0, max: 100 }} />
        </Group>
        <Group name="Spawning">
          <Row name="spawnFromPoint" type="boolean" />
          <Row name="spawnArea" type="number" props={{ min: 0, max: 90, step: 1 }} />
          <Row name="staggerSpawn" type="number" props={{ min: 0, max: 20, step: 0.5 }} />
          <Group name="Spawn locations" enabled={$options.spawnFromPoint}>
            {#each $options.spawnLocations as _, i}
              <div class="spawn-loc-row" role="group" aria-labelledby="spawn-loc-{i}-label">
                <div
                  class="spawn-loc-label"
                  id="spawn-loc-{i}-label"
                  title={rowDetails.spawnLocations}
                >
                  spawn {i + 1}
                </div>
                <SpawnLocation index={i} labelId="spawn-loc-{i}" />
                <button
                  class="remove-color"
                  type="button"
                  title="Remove this spawn location"
                  disabled={$options.spawnLocations.length < 2}
                  onclick={() => removeSpawnLocation(i)}
                >
                  <span class="cross">
                    {@html cross}
                  </span>
                </button>
              </div>
            {/each}
            <div class="spawn-loc-row add-loc">
              <button
                type="button"
                onclick={addSpawnLocation}
                title="Add another spawn origin (x,y as % of width/height)"
              >
                add location
              </button>
            </div>
          </Group>
        </Group>
      </Group>
      <Group name="Plugins">
        <Group name="Chaos">
          <Row name="chaos" type="number" props={{ min: 0, max: 100, step: 1 }} />
        </Group>
        <Group name="Flow">
          <Row name="flowField" type="boolean" />
          <Row name="flowAdherence" type="number" props={{ min: 0, max: 100, step: 1 }} />
          <div class="hint">flow field stays off with spawn from a point or pulse</div>
        </Group>
        <Group name="Pulse">
          <Row name="pulse" type="boolean" />
          <Row name="pulseDuration" type="number" props={{ min: 0, max: 20, step: 0.1 }} />
          <Row name="pulseInterval" type="number" props={{ min: 0, max: 20, step: 0.1 }} />
          <div class="hint">pulse only runs with spawn from a point</div>
        </Group>
        <Group name="Parallax Blur">
          <Row name="parallaxBlur" type="number" props={{ min: 0, max: 24, step: 1 }} />
          <Row name="parallaxAlpha" type="number" props={{ min: 0, max: 1, step: 0.01 }} />
          <div class="hint">
            parallax blur softens larger particles. parallax alpha multiplies their fade while blur
            is on. parallax changes their speed.
          </div>
        </Group>
      </Group>
      <Group name="Rendering">
        <Row name="trails" type="boolean" />
        <Row name="trailOpacity" type="number" props={{ min: 0, max: 1, step: 0.01 }} />
        <Row name="glow" type="number" props={{ min: 0, max: 50 }} />
        <Row name="composition" type="list" props={{ values: enums.composites }} />
        <div class="hint">default composition: "source-over"</div>
      </Group>
      <Group name="Color" visible>
        {#each $options.color as _, i}
          <Row name="color" type="color" props={{ index: i }}>
            <button
              class="remove-color"
              type="button"
              title="Remove this color"
              onclick={() => removeColor(i)}
            >
              <span class="cross">
                {@html cross}
              </span>
            </button>
          </Row>
        {/each}
        <Row>
          <button type="button" onclick={addColor} title="Add a new color">add color</button>
        </Row>
      </Group>
    </Group>
  </div>

  <section class="operations">
    <div class="import-export-btns">
      <button
        type="button"
        class="io-btn"
        onclick={onload}
        title="Paste a Sparticles options object"
      >
        <FolderOpen size={14} strokeWidth={1.75} />
        load
      </button>
      <button
        type="button"
        class="io-btn"
        onclick={onsave}
        title="Copy options that differ from the library defaults"
      >
        <Save size={14} strokeWidth={1.75} />
        save
      </button>
    </div>
    <button type="button" onclick={reset}>
      {#if !resetPrompt}Reset{:else}Confirm?{/if}
    </button>
  </section>
</section>

<style>
  .controls {
    position: fixed;
    right: 10px;
    top: 10px;
    padding: 10px;
    background: rgba(0, 0, 0, 0.66);
    backdrop-filter: blur(8px);
    width: 320px;
    border-radius: 5px;
    font-size: 11px;
    font-family: "Fira Code", Consolas, Menlo, Monaco, monospace;
    text-align: right;
    z-index: 10;
    max-height: calc(100vh - 130px);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transform: translate3d(0, 0, 0);
  }

  .settings {
    overflow-y: auto;
    overflow-x: hidden;
    min-height: 0;
    scrollbar-width: thin;
    scrollbar-color: #333 #1a1a1a;
  }

  .operations {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex: none;
  }

  .import-export-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .io-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .spawn-loc-row {
    padding: 2px 5px;
    display: flex;
    gap: 10px;
    align-items: center;
    border-top: 1px solid #333;
    background: #1a1a1a;
  }

  .spawn-loc-label {
    width: 104px;
    flex: 0 0 auto;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    text-align: left;
  }

  .spawn-loc-row.add-loc {
    justify-content: flex-end;
  }

  .remove-color {
    padding: 3px 5px 0;
    background: transparent;
    border: none;
    box-shadow: none;
  }

  .remove-color:hover .cross {
    fill: white;
  }

  .cross {
    width: 10px;
    height: 10px;
    display: inline-block;
    fill: #ddd;
  }

  .hint {
    text-align: right;
    padding: 5px;
    background-color: #1a1a1a;
    color: #9aa;
  }
</style>
