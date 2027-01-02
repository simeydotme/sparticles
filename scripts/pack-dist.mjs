/**
 * The repo keeps one real copy of each doc in packages/sparticles.
 * Root README.md and USAGE.md are shortcuts to those files, so GitHub and the
 * editor always show the same text. But that would mean the package would ship
 * without the docs, as NPM pack does not follow the symlinks.
 *
 * So prepack runs this script first. It copies the real README, USAGE.md, and
 * src/sparticles.js into the root, and remembers what it replaced. After the
 * tarball is written, postpack puts the shortcuts back and removes the copied
 * source file.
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
  for (const name of ["README.md", "USAGE.md"]) {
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
