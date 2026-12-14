/**
 * The repo keeps root `dist` and `README.md` as symlinks into packages/sparticles.
 * npm pack skips those links, so a publish would omit the library.
 * prepack copies the real files into the places the package has always published
 * (`dist/*`, `src/sparticles.js`, README). postpack puts the symlinks back.
 */
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "fs";
import { dirname } from "path";

const statePath = ".pack-state.json";

function isSymlink(path) {
  return existsSync(path) && lstatSync(path).isSymbolicLink();
}

function materialize() {
  const state = { links: {}, src: false };
  for (const name of ["README.md", "dist"]) {
    if (!isSymlink(name)) {
      continue;
    }
    const target = readlinkSync(name);
    state.links[name] = target;
    rmSync(name, { recursive: true, force: true });
    cpSync(target, name, { recursive: true });
  }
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
  for (const name of Object.keys(state.links)) {
    rmSync(name, { recursive: true, force: true });
    symlinkSync(state.links[name], name);
  }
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
