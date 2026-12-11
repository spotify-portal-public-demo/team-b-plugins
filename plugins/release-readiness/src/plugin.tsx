import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';

export const releaseReadinessContent = EntityContentBlueprint.make({
  params: {
    path: 'release-readiness',
    title: 'Release Readiness',
    filter: 'kind:component',
    loader: () =>
      import('./components/ReadinessTab').then(m => <m.ReadinessTab />),
  },
});

export const releaseReadinessPlugin = createFrontendPlugin({
  pluginId: 'release-readiness',
  info: { packageJson: () => import('../package.json') },
  extensions: [releaseReadinessContent],
});
