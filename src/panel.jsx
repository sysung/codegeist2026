import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Box, Button, Checkbox, Heading, Icon, Inline, Link, List, ListItem, Lozenge, SectionMessage, Spinner, Stack, Text, Tooltip, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'A source changed or is no longer readable. Refresh to check the current Story.',
  unavailable: 'Review unavailable. Check your access and try Refresh again.',
};
const inset = xcss({ paddingInlineStart: 'space.300' });

function FindingGroup({ label, appearance, empty, findings, marks, toggle }) {
  return <Stack space="space.100">
    <Heading as="h3"><Lozenge appearance={appearance}>{label}</Lozenge></Heading>
    {!findings.length && <Text>{empty}</Text>}
    {findings.map((finding) => <Stack key={finding.id} space="space.0">
      <Checkbox label={finding.severity === 'critical' ? `Critical · ${finding.label}` : finding.label}
        isChecked={Boolean(marks[finding.id])} onChange={() => toggle(finding.id)} />
      <Box xcss={inset}>
        <Stack space="space.025">
          <Text><Text as="span" weight="semibold">Impact · </Text>{finding.impact}</Text>
          <Text><Text as="span" weight="semibold">{finding.suggested ? 'Agent action · ' : 'Action · '}</Text>{finding.action}
            {finding.source && <> · <Link href={finding.source.url} openNewTab>{finding.source.label}</Link></>}
          </Text>
        </Stack>
      </Box>
    </Stack>)}
  </Stack>;
}

function ScopeComparison({ comparison, viaGraph }) {
  return <Stack space="space.025">
    <Text weight="semibold">{viaGraph ? 'Teamwork Graph' : 'Jira'} · {comparison.action}</Text>
    {comparison.items.map(({ request, boundary, url, label }) => <Text key={url}>
      {request}{boundary && ` · ${boundary}`} · <Link href={url} openNewTab>{label}</Link>
    </Text>)}
  </Stack>;
}

function Evidence({ review }) {
  const { graph } = review;
  const story = review.findings.flatMap((item) => item.citations).find((source) => source.url === review.storyUrl);
  const matches = (graph?.matches ?? []).map((match) => ({
    id: match.url, severity: 'warning', text: `Teamwork Graph · Compare this proposal with “${match.title ?? match.label}”.`,
    citations: [story, match].filter(Boolean), comparison: match.comparison, viaGraph: true,
  }));
  const rank = { critical: 0, warning: 1, positive: 2, context: 3 };
  const rows = [...matches, ...review.observations].sort((a, b) => rank[a.severity] - rank[b.severity]);
  const unique = [...new Map(rows.map((row) => [JSON.stringify([row.text, row.citations.map((c) => c.url)]), row])).values()];
  if (!unique.length) return <Text>No supporting sources were found for this Story.</Text>;
  return <List type="unordered">{unique.map((row) => <ListItem key={row.id}>
    {row.comparison ? <ScopeComparison comparison={row.comparison} viaGraph={row.viaGraph} /> : <Text>{row.text}
      {row.citations.map((source) => <React.Fragment key={source.url}>{' · '}<Link href={source.url} openNewTab>{source.label}</Link></React.Fragment>)}
    </Text>}
  </ListItem>)}</List>;
}

function Panel() {
  const [review, setReview] = useState(null);
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState('Review');
  const [marks, setMarks] = useState({});
  const busy = useRef(true);
  useEffect(() => {
    let active = true;
    invoke('getReview').catch(() => ({ kind: 'unavailable' })).then((value) => {
      if (!active) return;
      busy.current = false;
      setMarks({});
      setReview(value);
    });
    return () => { active = false; };
  }, [run]);
  function refresh() {
    if (busy.current) return;
    busy.current = true;
    setReview(null);
    setRun((number) => number + 1);
  }
  const valid = review?.kind === 'review';
  const findings = (review?.findings ?? []).map((finding) => {
    const action = finding.id === 'need' && finding.severity === 'warning' && review.graph?.needAction;
    return action ? { ...finding, action, suggested: true } : finding;
  });
  const warnings = [
    ...findings.filter((f) => f.severity === 'critical'),
    ...findings.filter((f) => f.severity === 'warning'),
    ...(review?.graph?.matches ?? []).map((match) => ({
      id: match.url, label: `Possible overlap with ${match.label}`, impact: match.comparison?.impact ?? 'Check the related Story’s scope.',
      action: match.comparison?.action ?? 'Compare both requests.', source: match,
    })),
  ];
  const limited = valid && (!review.coverageComplete || review.graph?.status !== 'complete' || !review.graph?.compared);
  const toggle = (id) => setMarks((previous) => ({ ...previous, [id]: !previous[id] }));
  return <Stack space="space.050">
    {review ? <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
      <Inline space="space.050">
        {valid && ['Review', 'Evidence'].map((name) => <Button key={name} spacing="compact"
          appearance="subtle" isSelected={tab === name} onClick={() => setTab(name)}>{name}</Button>)}
        {limited && <Tooltip content="Some comparisons are missing. Check prior work before planning.">
          <Button appearance="subtle" spacing="compact" onClick={() => setTab('Evidence')}>
            <Icon glyph="warning" label="Limited evidence. Check prior work before planning." size="small" />
          </Button>
        </Tooltip>}
      </Inline>
      <Inline alignBlock="center" space="space.100">
        {valid && <Inline alignBlock="center" space="space.050">
          <Icon glyph="information" label="" size="small" />
          <Text size="small"><Link href="https://www.atlassian.com/trust/atlassian-intelligence" openNewTab>Uses AI. Verify results.</Link></Text>
        </Inline>}
        <Tooltip content="Refresh review and evidence">
          <Button spacing="compact" onClick={refresh}>
            <Icon glyph="refresh" label="Refresh review and evidence" size="small" />
          </Button>
        </Tooltip>
      </Inline>
    </Inline> : <Spinner label="Checking the Story and related work" />}
    {review && !valid && <SectionMessage appearance="warning"><Text>{messages[review.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {valid && (tab === 'Review' ? <Stack space="space.150">
        <FindingGroup label="Warnings" appearance={warnings.some((f) => f.severity === 'critical') ? 'danger' : 'warning'}
          empty="No intake warnings in the evidence reviewed." findings={warnings} marks={marks} toggle={toggle} />
        <FindingGroup label="Checks met" appearance="success" empty="No intake checks confirmed yet."
          findings={findings.filter((f) => f.severity === 'positive')} marks={marks} toggle={toggle} />
    </Stack> : <Evidence review={review} />)}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
