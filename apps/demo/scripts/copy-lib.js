import { execSync } from "child_process";
import { cpSync, mkdirSync, rmSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const demoDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(demoDir, "../..");
const source = join(root, "packages/sparticles/dist");
const dest = join(demoDir, "vendor");

execSync("yarn build", {
  cwd: root,
  stdio: "inherit",
});

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(source, dest, { recursive: true });
console.log("Copied packages/sparticles/dist to apps/demo/vendor");
