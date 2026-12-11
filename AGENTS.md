This workspace was scaffolded by `portal-cli studio init` and is pre-configured for developing Backstage plugins and modules against an existing Portal instance using **Portal Studio**. Studio Mode connects your local workspace to Portal and hot-reloads frontend and backend features in-place, without needing a full local Backstage app.

## Authoritative documentation

When you need detail on Portal Studio, Portal, or Backstage, prefer these docs over guessing:

- [Portal Studio](https://backstage.spotify.com/docs/portal/portal-plugins/portal-studio) — how Studio Mode, hot reload, backend proxying, and selective loading work.
- [Developing Portal plugins](https://backstage.spotify.com/docs/portal/portal-plugins/) — overview of plugin development for Portal.
- [Get started](https://backstage.spotify.com/docs/portal/portal-plugins/get-started) — plugin fundamentals and the Portal-specific requirements.
- [Backstage frontend system](https://backstage.io/docs/frontend-system/) and [Backstage backend system](https://backstage.io/docs/backend-system/) — the plugin systems Portal targets.
- [Backstage build system](https://backstage.io/docs/tooling/cli/build-system) — how Backstage packages, roles, and the CLI fit together.

## Prerequisites

- Node.js 24 and Yarn 4 (see `package.json#engines` and `.yarnrc.yml`). If the repo has an `.nvmrc`, run `nvm use` before any node commands.
- [React Developer Tools](https://react.dev/learn/react-developer-tools) browser extension — required for React Refresh in Studio Mode.
- Access to a Portal instance — the workspace is already configured for the instance it was initialised against.

## Portal plugin requirements

Portal exclusively uses Backstage's **new** frontend and backend systems. Any plugin or module developed here must:

- Export a plugin created with `createFrontendPlugin` (frontend) or `createBackendPlugin` (backend), or a module created with `createFrontendModule` / `createBackendModule`.
- Declare a Backstage `role` and, where applicable, a `backstage.pluginId` in its `package.json`. Running `yarn fix` generates/repairs this metadata.
- Backend modules must list their `backstage.pluginPackage` (e.g. `@backstage/plugin-catalog-backend`) as a `devDependency` in their own `package.json`. Portal Studio requires it locally to load the module.

If you are adapting an existing Backstage plugin that only ships legacy exports, migrate it first using the [frontend](https://backstage.io/docs/frontend-system/building-plugins/migrating) and [backend](https://backstage.io/docs/backend-system/building-plugins-and-modules/migrating) migration guides.

## Typical workflow

1. `yarn new` — scaffold a plugin or module into `plugins/`. In automated contexts, pass every answer as a flag to avoid interactive prompts, e.g. `yarn new --select <template> --option name=<name>`. The available templates are listed under `backstage.cli.new.templates` in the root `package.json`.
2. `yarn start` — launch Portal Studio. Open the printed Bootstrap URL in your browser to activate Studio Mode in Portal. Frontend edits hot-reload; local backend endpoints are proxied from Portal automatically.
3. Iterate locally. Use browser DevTools (Console / Network / React DevTools) against the live Portal instance.
4. When ready to ship, run `yarn fix` to refresh package metadata, then run `yarn portal-cli repo publish --instance https://kubecon.spotifyportal.com` to publish to a Portal publishing source. Set `PORTAL_PUBLISH_TOKEN` to the source’s publish token, available from a Portal admin.

For large workspaces, `portal-cli studio start` supports selective loading (by path, glob, or `--plugin <id>`) to cut startup time — see the Portal Studio docs.

## Configuration

Local backends use the standard Backstage configuration system. Put secrets and instance-specific overrides in `app-config.local.yaml` (or another [supported config file](https://backstage.io/docs/conf/writing)) rather than environment variables, so they can be version-controlled alongside the code.

## Common scripts

- `yarn start` — Launch Portal Studio and print a Bootstrap URL.
- `yarn new` — Scaffold a plugin or module.
- `yarn tsc` — Fast TypeScript check for local development.
- `yarn tsc:full` — Full TypeScript check (no incremental cache, no `skipLibCheck`).
- `yarn build:all` — Build all packages in the workspace.
- `yarn test [path]` — Run unit tests in watch mode.
- `yarn test --no-watch [path]` — Run tests once (use this in automated / non-TTY contexts).
- `yarn test:all` — Run all tests with coverage.
- `yarn lint` / `yarn lint:all` — Lint changed files / the whole workspace.
- `yarn fix` — Apply repo fixers (generated package metadata, etc.).
- `yarn clean` — Clean build output.

## Coding conventions

This workspace does not enforce a house style beyond the lint and formatter rules already configured (`yarn lint`, `yarn fix`). Follow the conventions of the package you are editing, and keep style consistent within each file.
