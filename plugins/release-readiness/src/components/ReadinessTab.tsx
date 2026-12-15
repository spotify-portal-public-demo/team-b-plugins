import { ReactNode } from 'react';
import { useEntity } from '@backstage/plugin-catalog-react';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  Container,
  Flex,
  Grid,
  Text,
} from '@backstage/ui';
import { getReleaseData } from '../mockData';
import { computeVerdict } from '../verdict';
import { BuildStatus } from '../types';

type Tone = 'success' | 'warning' | 'danger';

const Row = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: ReactNode;
  tone?: Tone;
}) => (
  <Flex justify="between" align="center">
    <Text color="secondary">{label}</Text>
    <Text weight="bold" color={tone ?? 'primary'}>
      {value}
    </Text>
  </Flex>
);

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <Card>
    <CardHeader>
      <Text as="h3" variant="title-x-small" weight="bold">
        {title}
      </Text>
    </CardHeader>
    <CardBody>
      <Flex direction="column" gap="2">
        {children}
      </Flex>
    </CardBody>
  </Card>
);

const buildTone: Record<BuildStatus, Tone> = {
  passed: 'success',
  failed: 'danger',
  running: 'warning',
};

const verdictCopy = {
  go: { status: 'success', title: 'Go: ready to release' },
  caution: { status: 'warning', title: 'Go with caution' },
  'no-go': { status: 'danger', title: 'No-go: not ready to release' },
} as const;

export const ReadinessTab = () => {
  const { entity } = useEntity();
  const data = getReleaseData(entity.metadata.name);
  const verdict = computeVerdict(data);
  const { pipeline, ops } = data;
  const copy = verdictCopy[verdict.status];
  const reasons = [...verdict.blockers, ...verdict.warnings];

  return (
    <Container>
      <Flex direction="column" gap="4">
        <Alert
          status={copy.status}
          icon
          title={`${copy.title} (${data.currentVersion} → ${data.nextVersion})`}
          description={
            reasons.length ? reasons.join(' · ') : 'All signals green.'
          }
        />
        <Grid.Root columns={{ initial: '1', md: '2' }} gap="4">
          <Section title="Release candidate">
            <Row
              label="Version"
              value={`${data.currentVersion} → ${data.nextVersion}`}
            />
            <Row
              label="PRs since last release"
              value={data.prsSinceLastRelease}
            />
            <Row
              label="Unmerged release PRs"
              value={data.unmergedReleasePrs}
              tone={data.unmergedReleasePrs ? 'warning' : 'success'}
            />
            <Text color="secondary">Changelog</Text>
            {data.changelog.map(line => (
              <Text key={line} variant="body-small">
                • {line}
              </Text>
            ))}
          </Section>

          <Section title="Pipeline">
            <Row
              label="Latest build"
              value={`${pipeline.buildStatus} · ${pipeline.buildAgo}`}
              tone={buildTone[pipeline.buildStatus]}
            />
            <Row
              label="Test pass rate"
              value={`${pipeline.testPassRate}%`}
              tone={pipeline.testPassRate >= 95 ? 'success' : 'warning'}
            />
            <Row
              label="Staging"
              value={pipeline.stagingDeployed ? 'Deployed' : 'Not deployed'}
              tone={pipeline.stagingDeployed ? 'success' : 'warning'}
            />
            <Row
              label="Production rollout"
              value={`${pipeline.canaryPercent}%`}
              tone={pipeline.canaryPercent >= 100 ? 'success' : 'warning'}
            />
          </Section>

          <Section title="Ops risk">
            <Row
              label="Open incidents"
              value={ops.openIncidents}
              tone={ops.openIncidents ? 'danger' : 'success'}
            />
            <Row
              label="Open P1 bugs"
              value={ops.openP1Bugs}
              tone={ops.openP1Bugs ? 'danger' : 'success'}
            />
            <Row
              label="Change freeze"
              value={
                ops.freeze
                  ? `${ops.freeze.active ? 'Active' : 'Upcoming'}: ${
                      ops.freeze.window
                    }`
                  : 'None'
              }
              tone={ops.freeze?.active ? 'danger' : undefined}
            />
            <Row label="On-call" value={ops.onCall} />
            <Row
              label="Error rate"
              value={
                { up: '↑ rising', flat: '→ flat', down: '↓ falling' }[
                  ops.errorTrend
                ]
              }
              tone={ops.errorTrend === 'up' ? 'warning' : 'success'}
            />
          </Section>

          <Section title="Sign-offs">
            {data.signOffs.map(s => (
              <Row
                key={s.role}
                label={s.role}
                value={
                  s.approver ? `✓ ${s.approver} · ${s.approvedAt}` : 'Pending'
                }
                tone={s.approver ? 'success' : 'danger'}
              />
            ))}
          </Section>
        </Grid.Root>
      </Flex>
    </Container>
  );
};
