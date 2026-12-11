import { getReleaseData } from './mockData';
import { computeVerdict } from './verdict';
import { ReleaseData } from './types';

const ready = (): ReleaseData => ({
  ...getReleaseData('product-release-plugin'),
  unmergedReleasePrs: 0,
  pipeline: {
    buildStatus: 'passed',
    buildAgo: 'now',
    testPassRate: 100,
    stagingDeployed: true,
    canaryPercent: 100,
  },
});

describe('computeVerdict', () => {
  it('is go when everything is green', () => {
    expect(computeVerdict(ready()).status).toBe('go');
  });

  it('is caution for the Team B fixture', () => {
    const v = computeVerdict(getReleaseData('product-release-plugin'));
    expect(v.status).toBe('caution');
    expect(v.blockers).toEqual([]);
  });

  it.each<[string, (d: ReleaseData) => void]>([
    [
      'failed build',
      d => {
        d.pipeline.buildStatus = 'failed';
      },
    ],
    [
      'open incident',
      d => {
        d.ops = { ...d.ops, openIncidents: 1 };
      },
    ],
    [
      'open P1',
      d => {
        d.ops = { ...d.ops, openP1Bugs: 1 };
      },
    ],
    [
      'active freeze',
      d => {
        d.ops = { ...d.ops, freeze: { active: true, window: 'x' } };
      },
    ],
    [
      'missing sign-off',
      d => {
        d.signOffs = [{ role: 'QA' }];
      },
    ],
  ])('is no-go on %s', (_, mutate) => {
    const d = ready();
    mutate(d);
    expect(computeVerdict(d).status).toBe('no-go');
  });
});

describe('getReleaseData', () => {
  it('is deterministic for unknown entities', () => {
    expect(getReleaseData('new-service')).toEqual(
      getReleaseData('new-service'),
    );
  });

  it('marks unknown entities as not ready', () => {
    expect(computeVerdict(getReleaseData('new-service')).status).toBe('no-go');
  });
});
