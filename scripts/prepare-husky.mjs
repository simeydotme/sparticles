/**
 * GitHub installs of this package run `prepare`. Husky is a devDependency, so
 * a consumer install will not have it. Skip the hook setup in that case.
 */
import { existsSync } from "fs";
import { spawnSync } from "child_process";

if (!existsSync("node_modules/husky")) {
  process.exit(0);
}

const result = spawnSync("husky", { stdio: "inherit", shell: true });
process.exit(result.status ?? 1);
