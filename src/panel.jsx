import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Box, Button, Checkbox, Heading, Icon, Inline, Link, List, ListItem, Lozenge, SectionMessage, Stack, Tab, TabList, TabPanel, Tabs, Text, Tooltip, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'A source changed or is no longer readable. Refresh to check the current Story.',
  unavailable: 'Review unavailable. Check your access and try Refresh again.',
};
const inset = xcss({ paddingInlineStart: 'space.300' });
const refreshLabel = 'Refresh review and evidence';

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
          <Text><Text as="span" weight="semibold">{finding.suggested ? 'Agent action · ' : 'Action · '}</Text>{finding.action}</Text>
        </Stack>
      </Box>
    </Stack>)}
  </Stack>;
}

function Evidence({ review }) {
  const { graph } = review;
  const story = review.findings.flatMap((item) => item.citations).find((source) => source.url === review.storyUrl);
  const matches = (graph?.matches ?? []).map((match) => ({
    id: match.url, severity: 'warning', text: match.reason, citations: [story, match].filter(Boolean),
  }));
  const rank = { critical: 0, warning: 1, positive: 2, context: 3 };
  const rows = [...matches, ...review.observations].sort((a, b) => rank[a.severity] - rank[b.severity]);
  const unique = [...new Map(rows.map((row) => [JSON.stringify([row.text, row.citations.map((c) => c.url)]), row])).values()];
  if (!unique.length) return <Text>No supporting sources were found for this Story.</Text>;
  return <List type="unordered">{unique.map((row) => <ListItem key={row.id}>
    <Text>{row.text}
      {row.citations.map((source) => <React.Fragment key={source.url}>{' · '}<Link href={source.url} openNewTab>{source.label}</Link></React.Fragment>)}
    </Text>
  </ListItem>)}</List>;
}

function Panel() {
  const [review, setReview] = useState(null);
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState(0);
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
  const findings = (review?.findings ?? []).map((finding, i) => {
    const action = finding.id === 'need' && finding.severity === 'warning' && review.graph?.actions?.[i];
    return action ? { ...finding, action, suggested: true } : finding;
  });
  const warnings = [
    ...findings.filter((f) => f.severity === 'critical'),
    ...findings.filter((f) => f.severity === 'warning'),
    ...(review?.graph?.matches ?? []).map((match) => ({
      id: match.url, label: `Possible overlap with ${match.label}`, impact: match.reason,
      action: `Compare the audience and outcome in ${match.label}.`,
    })),
  ];
  const toggle = (id) => setMarks((previous) => ({ ...previous, [id]: !previous[id] }));
  const status = !review ? (run ? 'Refreshing review and evidence…' : 'Checking the Story and related work…')
    : !valid ? 'Review unavailable' : run ? 'Review and evidence refreshed' : 'Review ready';
  const graph = review?.graph;
  let comparisonNotice;
  if (valid && (!graph || graph.status === 'unavailable' || !graph.actions)) {
    comparisonNotice = 'Related work could not be compared. Refresh to try again.';
  } else if (graph?.status === 'partial') {
    comparisonNotice = 'Only some related Stories could be checked.';
  } else if (valid && !review.coverageComplete) {
    comparisonNotice = 'Some Jira or Confluence sources could not be checked. Review the available sources in Evidence.';
  }
  return <Stack space="space.050">
    <Inline spread="space-between" alignBlock="center">
      <Box role="status"><Text size="small">{status}</Text></Box>
      <Tooltip content={refreshLabel}><Button spacing="compact" isDisabled={!review} onClick={refresh}>
        <Icon glyph="refresh" label={refreshLabel} size="small" />
      </Button></Tooltip>
    </Inline>
    {comparisonNotice && <Text size="small">{comparisonNotice}</Text>}
    {review && !valid && <SectionMessage appearance="warning"><Text>{messages[review.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {valid && <Tabs id="ticketadvisor-review" selected={tab} onChange={setTab}>
      <TabList><Tab>Review</Tab><Tab>Evidence</Tab></TabList>
      <TabPanel><Stack space="space.150">
        <FindingGroup label="Warnings" appearance={warnings.some((f) => f.severity === 'critical') ? 'danger' : 'warning'}
          empty="No intake warnings in the evidence reviewed." findings={warnings} marks={marks} toggle={toggle} />
        <FindingGroup label="Checks met" appearance="success" empty="No intake checks confirmed yet."
          findings={findings.filter((f) => f.severity === 'positive')} marks={marks} toggle={toggle} />
        <Text size="small">Tick to mark as read. Marks reset each run.</Text>
      </Stack></TabPanel>
      <TabPanel><Evidence review={review} /></TabPanel>
    </Tabs>}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
