---
name: commit
description: Stage and commit with a Conventional Commit message, without bumping the version. Use when the user asks to commit, write a commit message, or review staged changes, and they are not cutting a release.
---

# Commit

Use this for a normal commit. A version bump uses the `bump-and-commit` skill instead. Do not change `package.json` versions here, and do not push.

Commit only when the user asked to commit, or asked to run this skill. Do not update git config. Do not skip hooks.

## Workflow

1. Run `git status`, `git diff`, and `git log -8 --format='%s'` in parallel. If nothing is staged, use the unstaged diff.
2. Reject secrets, tokens, and leftover debug logs. Do not stage `.env`, credentials, `apps/demo/vendor`, `apps/demo/dist`, `node_modules`, `.netlify`, `.claude`, or `.cursor/mcp.json`. Leave root `dist` unstaged too. Those built files belong in a version bump (`bump-and-commit`, after `yarn build`), not in a normal commit. `packages/sparticles/dist` is a symlink to that folder. If `dist` is dirty, say so and leave it out.
3. If unrelated changes are mixed, stage one logical commit and say what was left out.
4. Demo preset settings, photos, credits, and dock CSS do not get a `CHANGELOG.md` entry. Leave the changelog alone unless the change is a library option or behavior.
5. Commit with the message format below. If a hook fails, fix it and make a new commit. Do not amend. Then run `git status`.

## Format

```text
<type>(<optional-scope>): <imperative summary>

<optional body explaining why>

<optional footer, e.g. BREAKING CHANGE: ...>
```

Allowed types: `feat`, `fix`, `refactor`, `chore`, `docs`, `style`, `perf`, `test`, `ci`.

`style` is formatting only. A visual change in the demo is `fix` or `feat`.

Scope is optional. Use one when it names the area: `demo`, `presets`, `pulse`, `trails`, `flow`, `chaos`. Skip it when the change is the library as a whole.

## Rules

- Imperative summary ("add", not "added"), lowercase, under 72 characters, no trailing period.
- Body wraps at 72 characters. Say why, not a file list.
- A `BREAKING CHANGE:` footer is only for a change that breaks an existing option or setup.
- No `Co-Authored-By` trailer unless the user asks.

```text
fix(demo): keep the photo button still when the credit hides

The dock is anchored to the bottom, so dropping the credit line moved
the photo toggle.
```

## Commit

```bash
git commit -m "$(cat <<'EOF'
fix(demo): keep the photo button still when the credit hides

The dock is anchored to the bottom, so dropping the credit line moved
the photo toggle.

EOF
)"
```
