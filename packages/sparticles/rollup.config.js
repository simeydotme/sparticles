import { mkdirSync, writeFileSync } from "fs";
import { createRequire } from "module";
import { tmpdir } from "os";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import { gzipSync } from "zlib";
import terser from "@rollup/plugin-terser";
import babel from "@rollup/plugin-babel";
import serve from "rollup-plugin-serve";

const require = createRequire(import.meta.url);
const pkg = require("../../package.json");

const dev = process.env.ROLLUP_WATCH;
const prod = !dev;
const dir = dirname(fileURLToPath(import.meta.url));
const repo = resolve(dir, "../..");
const openPage = process.env.SPARTICLES_OPEN || "/packages/sparticles/example/vanilla/vanilla.html";
// `/` has no index.html. Serve a redirect so localhost:5555 opens the example
// (`yarn test` points this at the harness instead).
const redirectRoot = join(tmpdir(), "sparticles-dev-root");
if (dev) {
  mkdirSync(redirectRoot, { recursive: true });
  writeFileSync(
    join(redirectRoot, "index.html"),
    `<!doctype html>
<meta charset="utf-8">
<title>Sparticles</title>
<script>location.replace(${JSON.stringify(openPage)})</script>
<p><a href="${openPage}">Open the example</a></p>
`
  );
}
const banner = () => `/**!
 * Sparticles - ${pkg.description}
 * @version ${pkg.version}
 * @license ${pkg.license}
 * @author ${pkg.author}
 * @website ${pkg.homepage}
 * @repository ${pkg.repository.url.replace("git+", "")}
 */
`;

export default [
  {
    input: resolve(dir, "src/sparticles.js"),
    output: [
      {
        file: resolve(dir, "dist/sparticles.esm.js"),
        format: "esm",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        file: resolve(dir, "dist/sparticles.mjs"),
        format: "esm",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        name: "Sparticles",
        file: resolve(dir, "dist/sparticles.js"),
        format: "iife",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        name: "Sparticles",
        file: resolve(dir, "dist/sparticles.min.js"),
        format: "iife",
        banner: banner(),
        plugins: [prod && terser()],
      },
    ],
    plugins: [
      babel({
        babelrc: false,
        configFile: resolve(dir, "babel.config.js"),
        exclude: "node_modules/**",
        babelHelpers: "bundled",
      }),
      dev &&
        serve({
          contentBase: [redirectRoot, repo],
          host: "localhost",
          openPage: openPage,
          port: 5555,
        }),
    ],
    watch: {
      include: resolve(dir, "src/**"),
      chokidar: {
        usePolling: true,
        interval: 2000,
        binaryInterval: 2000,
      },
      buildDelay: 1000,
    },
  },
  pluginBundle("src/plugins/pulse.js", "pulse", "SparticlesPulse"),
  pluginBundle("src/plugins/chaos.js", "chaos", "SparticlesChaos"),
  pluginBundle("src/plugins/flowField.js", "flow-field", "SparticlesFlowField"),
  pluginBundle("src/plugins/parallaxBlur.js", "parallax-blur", "SparticlesParallaxBlur"),
];

function pluginBundle(input, fileBase, globalName) {
  return {
    input: resolve(dir, input),
    external: ["sparticles"],
    output: [
      {
        file: resolve(dir, "dist/" + fileBase + ".mjs"),
        format: "esm",
        banner: banner(),
        paths: { sparticles: "./sparticles.mjs" },
      },
      {
        file: resolve(dir, "dist/" + fileBase + ".js"),
        format: "iife",
        name: globalName,
        banner: banner(),
        globals: { sparticles: "Sparticles" },
      },
    ],
    plugins: [
      babel({
        babelrc: false,
        configFile: resolve(dir, "babel.config.js"),
        exclude: "node_modules/**",
        babelHelpers: "bundled",
      }),
      filesize(),
    ],
  };
}

// Print the same kind of size line the old filesize plugin did, without
// pulling pacote and the rest of the npm client into the install.
function filesize() {
  return {
    name: "filesize",
    writeBundle(_output, bundle) {
      for (const [name, item] of Object.entries(bundle)) {
        const source = item.type === "asset" ? item.source : item.code;
        const bytes = Buffer.byteLength(source);
        const gzip = gzipSync(source).length;
        console.log(`${name}: ${bytes} B, gzip ${gzip} B`);
      }
    },
  };
}
