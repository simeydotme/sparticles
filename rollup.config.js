import { terser } from "rollup-plugin-terser";
import babel from "@rollup/plugin-babel";
import filesize from "rollup-plugin-filesize";
import livereload from "rollup-plugin-livereload";
import serve from "rollup-plugin-serve";
import pkg from "./package.json";

const dev = process.env.ROLLUP_WATCH;
const prod = !dev;
const openPage = process.env.SPARTICLES_OPEN || "/example/vanilla/vanilla.html";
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
    input: "src/sparticles.js",
    output: [
      {
        file: "dist/sparticles.esm.js",
        format: "esm",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        file: "dist/sparticles.mjs",
        format: "esm",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        name: "Sparticles",
        file: "dist/sparticles.js",
        format: "iife",
        banner: banner(),
        plugins: [filesize()],
      },
      {
        name: "Sparticles",
        file: "dist/sparticles.min.js",
        format: "iife",
        banner: banner(),
        plugins: [prod && terser()],
      },
    ],
    plugins: [
      babel({
        babelrc: false,
        exclude: "node_modules/**",
        babelHelpers: "bundled",
      }),
      dev &&
        serve({
          contentBase: "",
          host: "localhost",
          openPage: openPage,
          port: 5555,
        }),
      dev && livereload(),
    ],
    watch: {
      include: "src/**",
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
];

function pluginBundle(input, fileBase, globalName) {
  return {
    input: input,
    external: ["sparticles"],
    output: [
      {
        file: "dist/" + fileBase + ".mjs",
        format: "esm",
        banner: banner(),
        paths: { sparticles: "./sparticles.mjs" },
      },
      {
        file: "dist/" + fileBase + ".js",
        format: "iife",
        name: globalName,
        banner: banner(),
        globals: { sparticles: "Sparticles" },
      },
    ],
    plugins: [
      babel({
        babelrc: false,
        exclude: "node_modules/**",
        babelHelpers: "bundled",
      }),
      filesize(),
    ],
  };
}
