/**
 * The published package needs src/sparticles.js at the root. The real source
 * lives in packages/sparticles/src. prepack copies that file into src/, and
 * postpack removes the copy so the repo stays as it was.
 *
 * README.md, USAGE.md, PLUGINS.md, and build-a-plugin.md are real files at
 * the repo root, so pack can include them as they are.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "fs";
import { dirname } from "path";

const statePath = ".pack-state.json";

function materialize() {
  const state = { src: false };
  const srcFile = "src/sparticles.js";
  if (!existsSync(srcFile)) {
    mkdirSync(dirname(srcFile), { recursive: true });
    cpSync("packages/sparticles/src/sparticles.js", srcFile);
    state.src = true;
  }
  writeFileSync(statePath, JSON.stringify(state));
}

function restore() {
  if (!existsSync(statePath)) {
    return;
  }
  const state = JSON.parse(readFileSync(statePath, "utf8"));
  if (state.src) {
    rmSync("src/sparticles.js", { force: true });
    try {
      rmdirSync("src");
    } catch {
      // leave src alone if something else is in it
    }
  }
  unlinkSync(statePath);
}

if (process.argv[2] === "restore") {
  restore();
} else {
  materialize();
}
