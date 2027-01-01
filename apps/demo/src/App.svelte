<script>
  import { onMount } from "svelte";
  import Stats from "stats.js";
  import Sparticles from "../vendor/sparticles.mjs";
  import "../vendor/pulse.mjs";
  import "../vendor/chaos.mjs";
  import "../vendor/flow-field.mjs";
  import "../vendor/parallax-blur.mjs";
  import octocat from "./assets/github.svg?raw";
  import Controls from "./Controls.svelte";
  import { BACKGROUNDS, color, showBackground } from "./lib/backgrounds.js";
  import { formatJson, mergeSparticlesOptionsImport, optionsDeltaFromSparticlesDefaults } from "./lib/importExport.js";
  import { options } from "./lib/options.js";
  import { PRESETS } from "./lib/presets.js";
  import { loadSession, persistSession, selectPreset, selectedPreset } from "./lib/session.js";

  let jsonVisible = $state(false);
  /** @type {"export" | "import"} */
  let jsonPanelMode = $state("export");
  let jsonText = $state("");
  /** @type {{ kind: "ok" | "warn" | "err"; text: string } | null} */
  let importFeedback = $state(null);

  const isMobile = /Mobi|Android/i.test(navigator.userAgent);
  let sparticles;
  let node = $state(null);
  let ready = $state(false);

  let ui = $derived(BACKGROUNDS[$selectedPreset] || BACKGROUNDS.none);
  let showPhoto = $derived(Boolean(ui.image) && $showBackground);

  function toggleBackground() {
    showBackground.update((on) => !on);
  }

  function creditHref(bg) {
    if (!bg.url) {
      return "";
    }
    if (bg.source === "Unsplash") {
      return `${bg.url}?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText`;
    }
    return bg.url;
  }

  function track() {
    if (typeof window.gtag === "function") {
      window.gtag("event", "github");
    }
  }

  function setNode(el) {
    node = el;
  }

  function mountParticles(el, opts) {
    if (jsonVisible && jsonPanelMode === "export") {
      jsonText = formatJson(optionsDeltaFromSparticlesDefaults(opts));
    }
    if (!el) {
      return;
    }
    if (sparticles && sparticles instanceof Sparticles) {
      try {
        sparticles.destroy();
      } catch {
        if (sparticles.canvas && sparticles.canvas.parentNode === el) {
          el.removeChild(sparticles.canvas);
        }
      }
    }
    const next = isMobile ? { count: 150 } : structuredClone(opts);
    sparticles = new Sparticles(el, next);
  }

  function addStats(statsNode) {
    const fps = new Stats();
    fps.dom.classList.add("stats");
    document.body.appendChild(fps.dom);
    function statsDisplay() {
      fps.begin();
      fps.end();
      requestAnimationFrame(statsDisplay);
    }
    requestAnimationFrame(statsDisplay);
    return {
      destroy() {
        fps.dom.remove();
      },
    };
  }

  function openExportJson() {
    importFeedback = null;
    jsonPanelMode = "export";
    jsonText = formatJson(optionsDeltaFromSparticlesDefaults($options));
    jsonVisible = true;
  }

  function openImportJson() {
    importFeedback = null;
    jsonPanelMode = "import";
    jsonText = "";
    jsonVisible = true;
  }

  function importSaveAndApply() {
    importFeedback = null;
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (error) {
      const message = error && error.message ? error.message : "parse error";
      importFeedback = { kind: "err", text: "Invalid JSON: " + message + "." };
      return;
    }
    if (parsed == null || typeof parsed !== "object" || Array.isArray(parsed)) {
      importFeedback = { kind: "err", text: "JSON must be a single object, not an array or primitive." };
      return;
    }
    if (
      Object.prototype.hasOwnProperty.call(parsed, "spawnFromCenter") &&
      !Object.prototype.hasOwnProperty.call(parsed, "spawnFromPoint")
    ) {
      parsed.spawnFromPoint = Boolean(parsed.spawnFromCenter);
      delete parsed.spawnFromCenter;
    }
    const merged = mergeSparticlesOptionsImport($options, parsed);
    options.set(merged.options);
    if (merged.warnings.length) {
      importFeedback = {
        kind: "warn",
        text: "Settings applied. " + merged.warnings.join(" "),
      };
    } else {
      importFeedback = { kind: "ok", text: "Settings imported; canvas re-rendered." };
      jsonVisible = false;
    }
  }

  function closeJsonPanel() {
    jsonVisible = false;
    importFeedback = null;
  }

  function choosePreset(event) {
    selectPreset(event.currentTarget.value);
  }

  $effect(() => {
    const el = node;
    const opts = $options;
    if (!ready || !el) {
      return;
    }
    const handle = setTimeout(() => {
      mountParticles(el, opts);
    }, 250);
    return () => clearTimeout(handle);
  });

  $effect(() => {
    $options;
    $selectedPreset;
    $color;
    $showBackground;
    if (!ready) {
      return;
    }
    const handle = setTimeout(persistSession, 250);
    return () => clearTimeout(handle);
  });

  onMount(() => {
    loadSession();
    ready = true;
  });
</script>

<main class:comet={$selectedPreset === "Comet Trails"} use:setNode use:addStats>
  <section class="overlay">
    <h1>Sparticles</h1>
    <p>
      <a href="https://github.com/simeydotme/sparticles" target="_blank" rel="noreferrer" onclick={track}>
        Documentation on Github
        <span class="octo">
          {@html octocat}
        </span>
      </a>
    </p>
  </section>

  {#if !isMobile}
    <Controls onsave={openExportJson} onload={openImportJson} />
    {#if showPhoto}
      <div class="background" style="background-image: url({ui.image});"></div>
    {:else}
      <div class="background" style="background-color: {$color};"></div>
    {/if}
    <div class="dock">
      <div class="dock-row">
        {#if ui.image}
          <button
            type="button"
            class="bg-toggle"
            class:on={showPhoto}
            aria-pressed={showPhoto}
            title={showPhoto ? "Hide the background photo" : "Show the background photo"}
            onclick={toggleBackground}>
            photo
          </button>
        {/if}
        {#if !showPhoto}
          <span class="dock-label">background</span>
          <label class="color-holder" title="change background color for preview">
            <input class="color-input" type="color" bind:value={$color} />
            <span class="color-output" style="background-color: {$color};"></span>
          </label>
        {/if}
        <select class="presetList" value={$selectedPreset} onchange={choosePreset}>
          {#each Object.keys(PRESETS) as preset}
            <option value={preset}>{preset}</option>
          {/each}
        </select>
      </div>
      {#if ui.author}
        <span class="credit" class:credit-off={!showPhoto} aria-hidden={showPhoto ? undefined : true}>
          <a href={creditHref(ui)} target="_blank" rel="noreferrer" tabindex={showPhoto ? undefined : -1}>
            Photo by {ui.author}</a>{#if ui.license}, {ui.license}{/if}
          {#if ui.source}on {ui.source}{/if}
        </span>
      {/if}
    </div>
    <div class="exportsettings" class:jsonVisible>
      <button type="button" class="exportoverlay" aria-label="Close" onclick={closeJsonPanel}></button>
      <div class="exportcontent">
        <h3>
          {#if jsonPanelMode === "import"}
            Paste a Sparticles options object (only changed keys, or a full set). Then save to apply to the
            controls and re-render the canvas.
          {:else}
            JSON contains only options that differ from the Sparticles v2.3.1 library defaults. Copy to use
            in your app.
          {/if}
        </h3>
        <textarea
          spellcheck="false"
          class:import-mode={jsonPanelMode === "import"}
          bind:value={jsonText}
          readonly={jsonPanelMode === "export"}></textarea>
        {#if importFeedback}
          <p
            class="import-feedback"
            class:ok={importFeedback.kind === "ok"}
            class:warn={importFeedback.kind === "warn"}
            class:err={importFeedback.kind === "err"}>
            {importFeedback.text}
          </p>
        {/if}
        {#if jsonPanelMode === "import"}
          <div class="import-actions">
            <button type="button" class="import-save" onclick={importSaveAndApply}>Save and import settings</button>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</main>

<style>
  main {
    width: 100%;
    height: 100%;
    margin: 0;
  }

  /* Solid through 40% of the canvas height, fully hidden by 60%. */
  main.comet :global(canvas.sparticles) {
    -webkit-mask-image: linear-gradient(to bottom, #000 40%, transparent 60%);
    mask-image: linear-gradient(to bottom, #000 40%, transparent 60%);
    -webkit-mask-size: 100% 100%;
    mask-size: 100% 100%;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
  }

  .overlay {
    text-align: right;
    text-shadow: 1px 1px 1px black;
    position: fixed;
    bottom: 10px;
    right: 15px;
    padding: 10px;
    border-radius: 10px;
    z-index: 1;
  }

  .dock {
    position: fixed;
    left: 20px;
    bottom: 20px;
    z-index: 12;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    max-width: min(440px, calc(100vw - 40px));
    padding: 10px 12px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.66);
    backdrop-filter: blur(8px);
    font-family: "Fira Code", Consolas, Menlo, Monaco, monospace;
    font-size: 11px;
  }

  .dock-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 2.3em;
  }

  .dock-label {
    color: #ddd;
  }

  .bg-toggle {
    font: inherit;
    color: #ddd;
    background: transparent;
    border: 1px solid rgba(255, 255, 255, 0.28);
    border-radius: 3px;
    padding: 4px 8px;
    cursor: pointer;
  }

  .bg-toggle.on {
    color: #fff;
    border-color: rgba(255, 255, 255, 0.7);
    background: rgba(255, 255, 255, 0.12);
  }

  .exportsettings {
    display: none;
    position: fixed;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 500;
    justify-content: center;
    align-items: center;
  }

  .exportoverlay {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 1;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
    min-height: 0;
    cursor: default;
  }

  .exportoverlay:hover,
  .exportoverlay:active,
  .exportoverlay:focus {
    background: transparent;
    border: none;
    color: transparent;
  }

  .exportcontent {
    z-index: 2;
    padding: 15px;
    background: rgba(0, 0, 0, 0.8);
    border-radius: 10px;
    max-width: 90vw;
  }

  .exportcontent h3 {
    font-size: 14px;
    font-weight: 400;
    text-align: center;
    margin: 0 0 10px 0;
    line-height: 1.4;
  }

  .exportcontent textarea {
    width: 75vw;
    max-width: 900px;
    height: 60vh;
    border: none;
    background: transparent;
    color: aquamarine;
    font-family: "Fira Code", Consolas, Monaco, monospace;
    font-size: 14px;
  }

  .exportcontent textarea.import-mode {
    color: #e0e0e0;
  }

  .import-feedback {
    margin: 8px 0 0 0;
    font-size: 12px;
    line-height: 1.3;
  }

  .import-feedback.ok {
    color: #7dffb0;
  }

  .import-feedback.warn {
    color: #ffdb7d;
  }

  .import-feedback.err {
    color: #ff8b8b;
  }

  .import-actions {
    display: flex;
    justify-content: center;
    margin-top: 12px;
  }

  .import-save {
    font-family: "Fira Code", Consolas, Menlo, Monaco, monospace;
    font-size: 12px;
    padding: 8px 16px;
    border-radius: 4px;
    background: #333;
    color: #eee;
    border: 1px solid #555;
    cursor: pointer;
  }

  .import-save:hover {
    background: #444;
  }

  .jsonVisible {
    display: flex;
  }

  h1 {
    font-size: 2.5rem;
    margin: 0;
    line-height: 1.2;
  }

  p,
  .octo,
  a {
    vertical-align: bottom;
    margin: 0;
  }

  a,
  .octo {
    display: inline-block;
  }

  .octo {
    fill: inherit;
    width: 20px;
    height: 20px;
    margin-left: 10px;
  }

  :global(.stats) {
    left: 10px !important;
    top: 10px !important;
    padding: 5px;
    border-radius: 5px;
    background: #100;
    filter: saturate(0);
  }

  .background {
    position: fixed;
    z-index: -2;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    background-size: cover;
    background-position: center;
  }

  .credit {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
    font-size: 12px;
    line-height: 1.35;
    min-height: 1.35em;
  }

  .credit-off {
    visibility: hidden;
  }

  .color-holder {
    display: flex;
    align-items: center;
    position: relative;
  }

  .color-input {
    padding: 0;
    width: 3em;
    height: 2.3em;
    opacity: 0;
    display: inline-block;
  }

  .color-output {
    position: absolute;
    top: 2px;
    left: -1px;
    right: -1px;
    bottom: 2px;
    border-radius: 3px;
    background: transparent;
    margin-right: 4px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    pointer-events: none;
  }

  .color-holder:hover .color-output {
    border-color: rgba(255, 255, 255, 0.7);
  }

  .presetList {
    animation: expose 6s ease 1;
  }

  @keyframes expose {
    55% {
      background-color: #444;
    }
    60% {
      background-color: #888;
    }
    70% {
      background-color: #444;
    }
    77% {
      background-color: #888;
    }
  }
</style>
