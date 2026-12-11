# Portal Plugin Workspace

This workspace was created using the Portal CLI. It is preconfigured for developing Backstage plugins and modules, and for previewing them live in your Portal instance using Studio Mode.

## Prerequisites

Make sure you have Node.js 24.x and Yarn installed. For in-depth guidance, see the [Backstage Prerequisites](https://backstage.io/docs/getting-started/#prerequisites) documentation.

You also need access to a Portal instance. If you don’t have one yet, see the Portal docs at [backstage.spotify.com/portal](https://backstage.spotify.com/portal).

For React Refresh to work correctly, you must have the [React Developer Tools](https://react.dev/learn/react-developer-tools) extension installed in your browser.

## Getting started

1. Create your first plugin or module using `yarn new`. The CLI will prompt you to pick a template for the type of feature you want to create. If you just want to get started quickly, try the `frontend-plugin` template. Once created, the package will be added to the workspace and picked up by Studio on the next start.

```bash
yarn new
```

2. Start Studio and open the Bootstrap URL. Run the dev environment, then open the URL printed in your terminal to activate Studio Mode in your Portal instance:

```bash
yarn start
```

3. Iterate inside Portal. With Studio Mode active, open your Portal instance and use the floating "Studio mode" control to view and manage which plugins are active, pause Studio Mode, or exit. Changes to your local code will hot-reload in Portal.

4. When ready to ship, use `yarn portal-cli repo publish --instance https://kubecon.spotifyportal.com` to publish to a Portal publishing source. Set `PORTAL_PUBLISH_TOKEN` to the source’s publish token, available from a Portal admin.

## Workspace layout

This workspace uses the common Backstage project layout, but is slimmed down with a focus on plugin development for Portal. For more in-depth documentation, see the [Backstage Build System](https://backstage.io/docs/tooling/cli/build-system) documentation.

- `plugins/` — Where your new plugins and modules live. The `yarn new` command places packages here.
- `app-config.yaml` — Local configuration for backends running in local development with Studio.
- `backstage.json` — Workspace metadata for Backstage.
- `tsconfig.json` — TypeScript project configuration shared across packages.

## Common scripts

- `yarn start` — Launch Studio and print a Bootstrap URL to open in Portal.
- `yarn new` — Scaffold a new plugin or module.
- `yarn tsc` — Run fast type checking for local development.
- `yarn tsc:full` — Run full type checking.
- `yarn build:all` — Build all packages in the workspace.
- `yarn test [path]` - Run unit tests in watch mode.
- `yarn test:all` — Run all unit tests and generate a coverage report.
- `yarn lint` - Lint changed files.
- `yarn lint:all` — Lint the entire workspace.
- `yarn fix` — Apply common repo fixes (formatting, config, etc.).
- `yarn clean` — Clean build output.

## Backstage Yarn Plugin

This workspace uses the Backstage Yarn Plugin to simplify dependency management. Use the `backstage:^` version range to easily select the Backstage version specified in the `backstage.json` file.

## Developing with Studio Mode

When Studio is running, the CLI prints a Bootstrap URL. Open it to enter Studio Mode in your Portal instance. While in Studio Mode, write operations that would impact production may prompt you for confirmation to help avoid accidental changes. If your workspace includes backend features, a local Studio backend is started and Portal routes API calls for those plugins to your local services.

## Troubleshooting

If Portal doesn’t update, ensure you opened the exact Bootstrap URL printed by `yarn start`. If no features are detected, run `yarn fix` and confirm that your packages declare a Backstage role and `backstage.pluginId` in their `package.json`. If backend startup fails, check the logs printed in your terminal.

## Learn more

For background and best practices, see the Portal documentation at [backstage.spotify.com/portal](https://backstage.spotify.com/portal) and the Backstage plugin authoring docs at [backstage.io](https://backstage.io/docs).
