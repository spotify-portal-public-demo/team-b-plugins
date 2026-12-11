import { ReleaseData } from './types';

const fixtures: Record<string, ReleaseData> = {
  'product-release-plugin': {
    currentVersion: 'v2.3.1',
    nextVersion: 'v2.4.0',
    prsSinceLastRelease: 14,
    unmergedReleasePrs: 1,
    changelog: [
      'feat: release readiness tab on entity pages',
      'feat: rollout progress surfaced in pipeline card',
      'fix: retry flaky deploy step on staging',
      'chore: bump @backstage/ui',
    ],
    pipeline: {
      buildStatus: 'passed',
      buildAgo: '12 min ago',
      testPassRate: 99.2,
      stagingDeployed: true,
      canaryPercent: 50,
    },
    ops: {
      openIncidents: 0,
      openP1Bugs: 0,
      freeze: { active: false, window: 'Dec 20 – Jan 3' },
      onCall: 'Joe (Team B)',
      errorTrend: 'flat',
    },
    signOffs: [
      { role: 'QA', approver: 'Priya', approvedAt: 'Today 09:42' },
      { role: 'Security', approver: 'Marcus', approvedAt: 'Yesterday 16:10' },
      { role: 'Product', approver: 'Lena', approvedAt: 'Today 11:05' },
    ],
  },
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic pseudo-random generator seeded from the entity name. */
function seeded(name: string) {
  let state = hash(name) || 1;
  return (max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % max;
  };
}

const people = ['Alex', 'Sam', 'Jordan', 'Riley', 'Taylor', 'Morgan'];

export function getReleaseData(entityName: string): ReleaseData {
  const fixture = fixtures[entityName];
  if (fixture) return fixture;

  const r = seeded(entityName);
  const minor = r(9);
  return {
    currentVersion: `v0.${minor}.${r(5)}`,
    nextVersion: `v0.${minor + 1}.0`,
    prsSinceLastRelease: 3 + r(25),
    unmergedReleasePrs: 1 + r(4),
    changelog: [
      'feat: initial public API',
      'fix: handle empty config on startup',
      'chore: add CI pipeline',
    ],
    pipeline: {
      buildStatus: r(3) === 0 ? 'passed' : 'failed',
      buildAgo: `${1 + r(5)} h ago`,
      testPassRate: 70 + r(25),
      stagingDeployed: r(2) === 0,
      canaryPercent: 0,
    },
    ops: {
      openIncidents: r(2),
      openP1Bugs: 1 + r(3),
      freeze: { active: false, window: 'Dec 20 – Jan 3' },
      onCall: 'Not configured',
      errorTrend: r(2) === 0 ? 'up' : 'flat',
    },
    signOffs: [
      { role: 'QA' },
      { role: 'Security' },
      r(2) === 0
        ? {
            role: 'Product',
            approver: people[r(people.length)],
            approvedAt: 'Today',
          }
        : { role: 'Product' },
    ],
  };
}
