# Sparticles demo

The site at [sparticlesjs.dev](https://sparticlesjs.dev). Svelte 5.

It does not install `sparticles` from npm. `dev` and `build` run the library build first (`yarn build` at the repo root) and copy `packages/sparticles/dist` into `vendor/`. The page imports those files.

## Develop

From the repo root:

```bash
yarn
yarn demo
```

`yarn` installs the library toolchain. `yarn demo` installs this app and serves it at http://localhost:5173/. `yarn demo:build` writes a static site to `apps/demo/dist`.

This app is not a workspace of the published package. Yarn 1 only allows workspaces when the root package is private, and the root package is the `sparticles` people install. The demo keeps its own `package.json` and lockfile so it stays out of that publish.

## Publish with the Netlify CLI

The site is a static build. [`netlify.toml`](netlify.toml) in this folder sets the publish directory to `dist` and a build command that installs from the repo root, builds the library, copies `dist`, then builds this app.

Use Node 20 and Yarn 1. Install the CLI once (`npm install -g netlify-cli`) and log in (`netlify login`).

From this folder:

```bash
cd apps/demo
netlify init
netlify deploy --build
netlify deploy --build --prod
```

`netlify init` links this folder to a site the first time. `netlify deploy --build` publishes a draft URL. Add `--prod` when you want that build on the live site.

If you connect the Git repo in the Netlify UI instead of the CLI, set the site's base directory to `apps/demo` so Netlify uses this folder's `netlify.toml`. The build command already walks up to the repo root to install and build the library, so the base directory should stay `apps/demo` and the publish directory `dist`.
