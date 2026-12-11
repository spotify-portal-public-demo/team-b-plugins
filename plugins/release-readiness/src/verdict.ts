import { ReleaseData } from './types';

export type VerdictStatus = 'go' | 'caution' | 'no-go';

export interface Verdict {
  status: VerdictStatus;
  blockers: string[];
  warnings: string[];
}

export function computeVerdict(data: ReleaseData): Verdict {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const { pipeline, ops } = data;

  if (pipeline.buildStatus === 'failed') blockers.push('Latest build failed');
  if (ops.openIncidents > 0)
    blockers.push(`${ops.openIncidents} open incident(s)`);
  if (ops.openP1Bugs > 0) blockers.push(`${ops.openP1Bugs} open P1 bug(s)`);
  if (ops.freeze?.active)
    blockers.push(`Change freeze active (${ops.freeze.window})`);
  const missing = data.signOffs.filter(s => !s.approver).map(s => s.role);
  if (missing.length) blockers.push(`Missing sign-off: ${missing.join(', ')}`);

  if (pipeline.buildStatus === 'running') warnings.push('Build still running');
  if (!pipeline.stagingDeployed) warnings.push('Not deployed to staging');
  if (pipeline.canaryPercent < 100)
    warnings.push(`Rollout at ${pipeline.canaryPercent}%`);
  if (ops.errorTrend === 'up') warnings.push('Error rate trending up');
  if (data.unmergedReleasePrs > 0)
    warnings.push(`${data.unmergedReleasePrs} release PR(s) not merged`);

  let status: VerdictStatus = 'go';
  if (blockers.length) status = 'no-go';
  else if (warnings.length) status = 'caution';
  return { status, blockers, warnings };
}
