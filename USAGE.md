# Usage

Sparticles is the same library in every setup. You attach it to a DOM node, pass options if you want them, and destroy the instance when that node goes away.

The short, framework-agnostic version lives in the [README](README.md#installation). Pick your setup below:

- [Svelte](#svelte)
- [Vue](#vue)
- [React](#react)
- [Vanilla JS](#vanilla-js)
- [Bundler](#bundler)
- [jQuery](#jquery)

Options, motion, and plugins stay in the [README](README.md#options). Come back here when you need the mount and cleanup steps for your stack.

## Svelte

Sparticles needs a real DOM node, so create it after the component has mounted, and destroy it when the component leaves.

1. Install the package. It runs in the page, so keep it in `dependencies`:

```bash
yarn add sparticles
# or npm, if you prefer
npm install sparticles
```

2. Bind a container, start Sparticles in `onMount`, and destroy it in `onDestroy`:

```html
<script>
  import { onMount, onDestroy } from "svelte";
  import Sparticles from "sparticles";

  let container;
  let sparticles;

  onMount(() => {
    if (container) {
      sparticles = new Sparticles(container, { count: 100, color: "gold" });
    }
  });

  onDestroy(() => {
    if (sparticles) {
      sparticles.destroy();
    }
  });
</script>

<div bind:this={container} class="sparticles-wrap"></div>
```

Give `.sparticles-wrap` a height, or pass `width` and `height`, or the canvas has nothing to fill.

You can also keep init and cleanup in a Svelte action. That is the same idea as the SvelteKit example in this repo:

```html
<script>
  import Sparticles from "sparticles";

  function sparticles(node, options = {}) {
    const instance = new Sparticles(node, options);
    return {
      destroy() {
        instance.destroy();
      },
    };
  }
</script>

<div use:sparticles={{ count: 100, color: "gold" }} class="sparticles-wrap"></div>
```

SvelteKit uses that same action. The node is only there in the browser, which is why the action is a good fit.

## Vue

In Vue 3, wait until the container ref exists, then destroy the instance when the component unmounts.

1. Install the package:

```bash
yarn add sparticles
# or npm, if you prefer
npm install sparticles
```

2. With `<script setup>`, create Sparticles in `onMounted` and destroy it in `onUnmounted`:

```vue
<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import Sparticles from "sparticles";

const container = ref(null);
let instance = null;

onMounted(() => {
  if (container.value) {
    instance = new Sparticles(container.value, { count: 100 });
  }
});

onUnmounted(() => {
  if (instance) {
    instance.destroy();
  }
});
</script>

<template>
  <div ref="container" class="sparticles-wrap"></div>
</template>
```

3. With the Options API, use a container ref and `mounted` / `beforeUnmount`:

```vue
<script>
import Sparticles from "sparticles";

export default {
  data() {
    return { instance: null };
  },
  mounted() {
    if (this.$refs.container) {
      this.instance = new Sparticles(this.$refs.container, { count: 100 });
    }
  },
  beforeUnmount() {
    if (this.instance) this.instance.destroy();
  },
};
</script>

<template>
  <div ref="container" class="sparticles-wrap"></div>
</template>
```

If you skip `destroy()`, Vue can leave the canvas and the resize listener behind after the component is gone.

## React

React gives you the node through a ref. Create Sparticles in `useEffect`, and return `destroy` so unmount cleans up.

1. Install the package:

```bash
yarn add sparticles
# or npm, if you prefer
npm install sparticles
```

2. Attach it to the container:

```jsx
import { useRef, useEffect } from "react";
import Sparticles from "sparticles";

export function ParticleBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const instance = new Sparticles(containerRef.current, { count: 100 });
    return () => instance.destroy();
  }, []);

  return <div ref={containerRef} className="sparticles-wrap" />;
}
```

If the particles should follow option changes, depend on those values and recreate the instance:

```jsx
useEffect(() => {
  if (!containerRef.current) return;
  const instance = new Sparticles(containerRef.current, options);
  return () => instance.destroy();
}, [options.count, options.speed /* etc. */]);
```

An empty dependency list is enough when the options stay still. Recreating on every render would flicker.

## Vanilla JS

Use this path when you want a script tag and no bundler.

1. Download [`sparticles.min.js`](https://github.com/simeydotme/sparticles/releases/latest/download/sparticles.min.js) from the latest release. If you already installed the package, the same file is at `node_modules/sparticles/dist/sparticles.min.js`. Put it in your app directory. On a CMS you may need to upload it to the server.

2. Include it in the page:

```html
<script src="../path/to/sparticles.min.js"></script>
```

3. Initialise Sparticles after that script has loaded, and after the container exists:

```html
<div id="myDiv"></div>
<script>
  window.onload = function() {
    let myElement = document.getElementById("myDiv");
    let mySparticles = new Sparticles(myElement, { count: 100 }, 400);
  }
</script>
```

Make sure this code runs *after* the `sparticles.min.js` tag. If it runs first, `Sparticles` is not on `window` yet.

The `400` is the canvas width. Height uses that same number unless you pass a fourth argument.

## Bundler

This is the plain module path: Vite, webpack, Rollup, or any app that can `import`. Framework apps can start here, then follow the Svelte, Vue, or React section for mount and cleanup.

1. Install the package into `dependencies`:

```bash
yarn add sparticles
# or npm, if you prefer
npm install sparticles
```

2. Import the module where you want the particles:

```js
import Sparticles from "sparticles";
```

3. Attach Sparticles to a DOM node when that node is available:

```js
new Sparticles(node, { count: 100 }, 400);
```

Wait until the node is in the document. Creating the instance too early is the usual bundler snag.

If you want a plugin, import it from the same package and register it before `new Sparticles`. The [plugins](README.md#plugins) section has the names.

## jQuery

jQuery sites can use the same script file as [Vanilla JS](#vanilla-js). The constructor still wants a real DOM node, so pass the element, not the jQuery object.

1. Include jQuery, then `sparticles.min.js`.

2. Wait until the document is ready, then take the element with `[0]` or `.get(0)`:

```html
<script>
  $(function() {
    let $el = $("#myDiv");
    let mySparticles = new Sparticles($el[0], { count: 100 }, 400);
  });
</script>
```

If you pass `$("#myDiv")` itself, Sparticles will treat that object as options, because it is not an `HTMLElement`. And if this code runs before `#myDiv` exists, `$el[0]` is empty.
