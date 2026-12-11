import { releaseReadinessPlugin } from './plugin';

describe('release-readiness', () => {
  it('should export plugin', () => {
    expect(releaseReadinessPlugin).toBeDefined();
  });
});
