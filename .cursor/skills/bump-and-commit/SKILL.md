---
name: bump-and-commit
description: Bump the root and apps/demo package versions using the AGENTS.md release rules, then stage and commit with this repo's bump message. Use when the user asks to bump the version, cut a release, or commit the current work as a version bump.
---

# Bump and commit

This skill is only for a release. A normal commit uses the `commit` skill and a Conventional Commit subject.

Commit only when the user asked to commit, or asked to run this skill. Do not push. Do not create a git tag unless the user asks. A tag is the version alone (`2.4.0`), never `v2.4.0`.

## Version

Read `AGENTS.md` before choosing the bump. The published version is the root `package.json`. `apps/demo/package.json` must be set to that same version in this commit. If the two files differ, bump from the root version and write the new version to both.

Classify the work being released, not the version edit itself:

- **patch** — the only product changes are under `apps/demo` or `packages/sparticles/example/test`
- **minor** — a non-breaking library change
- **major** — a breaking library change, or a significant design or architecture change

A library change mixed with demo work is minor or major, not a patch. `2.4.0` becomes `2.4.1`, `2.5.0`, or `3.0.0`.

## Changelog

Library changes only. Demo preset settings, photos, credits, and dock CSS never get an entry.

- If `## Unreleased` has notes, rename that heading to `## <new version>`.
- If a library change has no Unreleased notes, add the user-facing note under `## <new version>` in the current changelog voice.
- A demo-only patch with an empty Unreleased section leaves `CHANGELOG.md` unchanged.

## Build

After both `package.json` versions are written, run `yarn build` before staging. Do this on every bump, including a demo-only patch. The banners in `packages/sparticles/dist` carry that version, and `yarn dev` does not minify `sparticles.min.js`. Stage `packages/sparticles/dist` with the bump. Root `dist` is a symlink to that folder.

## Stage

Do not update git config. Do not skip hooks.

Leave out secrets (`.env`, credentials), `apps/demo/vendor`, `apps/demo/dist`, `node_modules`, `.netlify`, `.claude`, and `.cursor/mcp.json`. Include `packages/sparticles/dist`.

If a library fix and an unrelated experiment are mixed, stage only the release and say what was left out. Do not make an empty commit.

## Message

This repo does not use Conventional Commits. Match the existing bump commits.

```text
bump to <version>: <imperative summary>

<optional body: why, not a file list>
```

- Imperative summary ("add", not "added"). Under 72 characters. No trailing period.
- Body wraps at 72 characters. One short paragraph on why the release exists.
- No `Co-Authored-By` trailer unless the user asks.

```text
bump to 2.4.0: glow on image shapes

Image and SVG sprites bake the same halo as the built-in shapes, so a glow
already set on an image starts to show.
```

## Commit

Run in parallel first: `git status`, `git diff` (staged and unstaged), `git log -8 --format='%s%n%b'` so the message matches recent bumps.

Pass the message as a heredoc:

```bash
git commit -m "$(cat <<'EOF'
bump to 2.4.1: short imperative summary

Why this release exists.

EOF
)"
```

If a hook fails, fix the problem and make a new commit. Do not amend. Afterward, run `git status` and report the commit subject.
