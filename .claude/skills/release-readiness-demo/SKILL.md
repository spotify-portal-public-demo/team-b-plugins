---
name: release-readiness-demo
description: Build the Team B "Release Readiness" entity-tab plugin end to end (scaffold, code, checks, Portal Studio, branch + PR) the same way every time. Use whenever the user asks to build a readiness or release-readiness plugin, tab or page for components or services, even in a short, casual request such as "let's build a readiness plugin for components" that mentions a release candidate, pipeline status, operating/ops risks or sign-offs. Also use when asked to rebuild or demo it, or when the prompt mentions the "Release readiness plugin plan" workspace page.
---

# Release Readiness plugin: repeatable demo build

The goal is a fast, predictable, live-demo-safe build of `plugins/release-readiness`: a frontend plugin that adds a **Release Readiness** tab to Component entity pages, using mocked release signals. Follow these steps in order and don't improvise on scope. Every run should produce the same plugin.

## 0. Context (keep it quick, and narrate it for the audience)

1. Load the Portal workspace "Portal Release Plugin" (`workspace.get-workspace-context`, workspace id `8334f144-8685-4c4e-8ec7-19f89a9d7cbc`) and read the wiki page `release-readiness-plugin-plan`. That page is the plan; this skill is how to carry it out.
2. Apply the approved AI Explorer skill **using-backstage-frontend-system** (from the backstage-skills repo, `skills/using-backstage-frontend-system`): `createFrontendPlugin` from `@backstage/frontend-plugin-api`, `@backstage/ui` components, no `core-components` page chrome.

Don't ask clarifying questions; the spec below is fixed. A short prompt like "build a readiness plugin with release candidate, pipeline, ops risk and sign-offs" means this whole flow: mock data, new branch, checks, Portal Studio, PR. Don't enter plan mode or ask for approval along the way.

## 1. Branch

- Branch name: unless the user gives one, use `release-readiness-<MMDD-HHMM>` (current time), so repeated runs never collide. Branch from `origin/main`.
- If you're in a session directory that requires worktrees, create a worktree; otherwise check out a new branch.
- If `plugins/release-readiness` already exists on the base, stop and tell the user. (Someone merged a previous run to main: rebuild under a different `pluginId`, e.g. `release-readiness-2`, only if they ask.)

## 2. Install + scaffold

```bash
yarn install
yarn new --select frontend-plugin --option pluginId=release-readiness
cd plugins/release-readiness
yarn add @backstage/plugin-catalog-react@backstage:^ @backstage/catalog-model@backstage:^
yarn add -D react-router-dom@^6 react-dom@^18
rm -rf src/components/TodoPage src/components/TodoList src/routes.ts
```

Known gotchas (already solved; don't rediscover them):
- The template must be selected as `frontend-plugin`. The full `@backstage/cli-module-new/templates/...` path fails with "Template not found".
- `react-router-dom` must be a devDependency, otherwise `plugin.test.ts` fails with "Cannot find module 'react-router-dom'".
- Root `package.json` pins `@azure/msal-common` to `16.17.0` because 16.18.0 is missing from Artifactory. If `yarn install` fails with "msal-common … No candidates found", that pin is missing.
- Lint forbids nested ternaries (`no-nested-ternary`). Use if/else or lookup maps.

## 3. Write the code (spec)

Write these files in `plugins/release-readiness/src/`. The reference implementation lives in `reference/` next to this skill: match its behaviour and fixture values exactly. In a live demo, write the files yourself from the reference so the audience sees code being written, but don't change the fixture numbers or labels.

| File | Contents |
| --- | --- |
| `types.ts` | `ReleaseData` (version, PR counts, changelog, `pipeline`, `ops`, `signOffs`) |
| `mockData.ts` | `getReleaseData(entityName)`: hand-written fixture for `product-release-plugin`; seeded, deterministic fallback for anything else |
| `verdict.ts` | `computeVerdict(data)` gives `go` / `caution` / `no-go` with `blockers` and `warnings` |
| `verdict.test.ts` | Go, caution (Team B fixture), one no-go test per blocker, determinism |
| `plugin.tsx` | `EntityContentBlueprint` (from `@backstage/plugin-catalog-react/alpha`), path `release-readiness`, title `Release Readiness`, filter `kind:component`, inside `createFrontendPlugin({ pluginId: 'release-readiness' })` |
| `components/ReadinessTab.tsx` | `useEntity()`, then an `Alert` verdict banner plus a 2×2 `Grid.Root` of `Card`s: Release candidate, Pipeline, Ops risk, Sign-offs |

Verdict rules:
- **No-go** if the build failed, there are open incidents, there are open P1s, a freeze is active, or any sign-off is missing.
- **Caution** if the build is running, staging isn't deployed, rollout is under 100%, the error trend is up, or release PRs are unmerged.
- **Go** otherwise.

Wording rules (audience-facing, keep these exact):
- Say **"Production rollout"** / **"Rollout at N%"**, never "canary".

Expected demo outcomes:
- `product-release-plugin` (Team B) shows **"Go with caution"** (rollout at 50%, 1 unmerged release PR).
- Any other component shows **No-go** (P1 bugs, missing sign-offs). This sets up the hand-back line: "Let's see what it tells us about your new service."

## 4. Verify (all must pass before pushing)

```bash
yarn fix
yarn prettier --write plugins/release-readiness
yarn tsc:full
yarn lint:all
yarn test --no-watch plugins/release-readiness
```

Fix failures; don't skip them. Report the actual results.

## 5. Show it

Start `yarn start` in the background, wait for `Bootstrap URL:`, and give the user that URL plus the path: Catalog → `product-release-plugin` → **Release Readiness**.

## 6. Commit, push, PR

- One commit: `Add release-readiness entity tab plugin`.
- Push, then `gh pr create --base main` with a short summary (cards, verdict rules, data is mocked, link to the workspace plan page) and the test results.
- The `Portal PR preview` workflow runs on the PR. Watch it with `gh run watch` and report pass/fail with its URL.

Don't merge. The user merges.
