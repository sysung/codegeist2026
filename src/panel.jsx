import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Checkbox, Heading, Link, List, ListItem, Lozenge, SectionMessage, Spinner, Stack, Tab, TabList, TabPanel, Tabs, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'The saved issue changed while the review was running. Rerun to review its current revision.',
  unavailable: 'The review is unavailable. Check your Jira and Confluence access and rerun.',
};

function FindingGroup({ label, appearance, empty, findings }) {
  const [reviewed, setReviewed] = useState({});
  return <Stack space="space.100">
    <Heading as="h3"><Lozenge appearance={appearance}>{label}</Lozenge></Heading>
    {!findings.length && <Text>{empty}</Text>}
    {findings.map((finding) => <Stack key={finding.id} space="space.0">
      <Checkbox label={finding.severity === 'critical' ? `Critical · ${finding.label}` : finding.label}
        isChecked={Boolean(reviewed[finding.id])}
        onChange={() => setReviewed((previous) => ({ ...previous, [finding.id]: !previous[finding.id] }))} />
      <List type="unordered">
        <ListItem><Text><Text as="span" weight="semibold">Impact · </Text>{finding.impact}</Text></ListItem>
        <ListItem><Text><Text as="span" weight="semibold">{finding.suggested ? 'Agent action · ' : 'Action · '}</Text>{finding.action}</Text></ListItem>
      </List>
    </Stack>)}
  </Stack>;
}

function Panel() {
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [request, setRequest] = useState({ graphReview: false });
  const [tab, setTab] = useState(0);
  useEffect(() => {
    let active = true;
    setRunning(true);
    setResult(null);
    invoke('getReview', request).then(
      (value) => { if (active) setResult(value); },
      () => { if (active) setResult({ kind: 'unavailable' }); },
    ).finally(() => { if (active) setRunning(false); });
    return () => { active = false; };
  }, [request]);

  const graph = result?.graph;
  const findings = (result?.findings ?? []).map((finding, index) => {
    const maySuggest = finding.severity === 'warning' && finding.id === 'need';
    const suggestion = maySuggest && graph?.actions?.[index];
    return suggestion ? { ...finding, action: suggestion, suggested: true } : finding;
  });
  const warnings = [
    ...findings.filter((finding) => finding.severity === 'critical'),
    ...findings.filter((finding) => finding.severity === 'warning'),
    ...(graph?.matches ?? []).map((match) => ({
      id: match.url, label: `Possible overlap with ${match.label}`, impact: match.reason,
      action: `Compare the audience and outcome in ${match.label}.`,
    })),
  ];
  const citations = result?.kind === 'review' ? [...new Map(result.findings
    .flatMap((finding) => finding.citations)
    .concat(graph?.matches ?? [])
    .map((citation) => [citation.url, citation])).values()] : [];

  return <Stack space="space.150">
    {running && <Spinner label="Reviewing saved Story" />}
    {result && result.kind !== 'review' && <SectionMessage appearance="warning"><Text>{messages[result.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {result?.kind === 'review' && <Tabs id="ticketadvisor-review" selected={tab} onChange={setTab}>
      <TabList><Tab>Review</Tab><Tab>Evidence</Tab></TabList>
      <TabPanel>
        <Stack space="space.150">
          <FindingGroup label="Warnings" appearance={warnings.some((item) => item.severity === 'critical') ? 'danger' : 'warning'}
            empty="No intake warnings in the evidence reviewed." findings={warnings} />
          <FindingGroup label="Checks met" appearance="success" empty="No intake checks confirmed yet."
            findings={findings.filter((finding) => finding.severity === 'positive')} />
          <Text size="small">Tick to mark as read. Marks reset each run.</Text>
        </Stack>
      </TabPanel>
      <TabPanel>
        <Stack space="space.150">
          <Text size="small">{result.automatic}</Text>
          <Heading as="h3">Story details</Heading>
          <List type="unordered">{findings.map((finding) =>
            <ListItem key={finding.id}>{finding.title} · {finding.detail}</ListItem>)}</List>
          <Heading as="h3">Search coverage</Heading>
          <List type="unordered">{result.coverage.map((line) => <ListItem key={line}>{line}</ListItem>)}</List>
          <Text size="small">Saved revision {result.revision}.</Text>
          <Heading as="h3">Teamwork Graph</Heading>
          {!graph ? <Text>Run the Graph review to compare additional work.</Text> : <>
            <Text>{graph.status === 'unavailable' ? 'Graph unavailable.' :
              `Jira candidates: ${graph.baselineCount}. Additional readable Graph candidates: ${graph.candidateCount}. Search ${graph.status}.`}</Text>
            <Text>{!graph.actions ? 'Agent comparison unavailable.' :
              graph.status === 'unavailable' ? 'No Graph candidates could be checked.' :
              `Additional matches flagged by the agent: ${graph.matches.length}.`}</Text>
          </>}
        </Stack>
      </TabPanel>
    </Tabs>}
    <Button onClick={() => setRequest({ graphReview: false })} isDisabled={running}>Rerun saved Story review</Button>
    {result?.kind === 'review' && <>
      <Button onClick={() => { setTab(1); setRequest({ graphReview: true }); }} isDisabled={running}>Review with Teamwork Graph and AI</Button>
      {citations.length > 0 && <>
        <Heading as="h3">Sources</Heading>
        <List type="unordered">
          {citations.map((citation) => <ListItem key={citation.url}>
            <Link href={citation.url} openNewTab>{citation.url === result.storyUrl ? `Saved Story · ${citation.label}` : citation.label}</Link>
          </ListItem>)}
        </List>
      </>}
    </>}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
