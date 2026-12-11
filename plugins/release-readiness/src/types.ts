export type BuildStatus = 'passed' | 'failed' | 'running';
export type Trend = 'up' | 'flat' | 'down';

export interface SignOff {
  role: 'QA' | 'Security' | 'Product';
  approver?: string;
  approvedAt?: string;
}

export interface ReleaseData {
  currentVersion: string;
  nextVersion: string;
  prsSinceLastRelease: number;
  unmergedReleasePrs: number;
  changelog: string[];
  pipeline: {
    buildStatus: BuildStatus;
    buildAgo: string;
    testPassRate: number;
    stagingDeployed: boolean;
    canaryPercent: number;
  };
  ops: {
    openIncidents: number;
    openP1Bugs: number;
    freeze?: { active: boolean; window: string };
    onCall: string;
    errorTrend: Trend;
  };
  signOffs: SignOff[];
}
