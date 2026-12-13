import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Link, List, ListItem, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'The saved issue changed while the review was running. Rerun to review its current revision.',
  unavailable: 'The review is unavailable. Check your Jira and Confluence access and rerun.',
};

const findingGroups = [
  { severity: 'critical', label: 'Critical warnings', appearance: 'danger' },
  { severity: 'warning', label: 'Warnings', appearance: 'warning' },
  { severity: 'positive', label: 'Checks met', appearance: 'success' },
];

function Findings({ findings, nextFindingId }) {
  return findingGroups.map(({ severity, label, appearance }) => {
    const group = findings.filter((finding) => finding.severity === severity);
    if (!group.length) return null;
    return <Stack key={severity} space="space.050">
      <Heading as="h3"><Lozenge appearance={appearance}>{label}</Lozenge></Heading>
      <List type="unordered">
        {group.map((finding) => <ListItem key={finding.id}>
          <Text><Text as="span" weight="semibold">{finding.title}.</Text> {finding.detail}</Text>
          {severity !== 'positive' && finding.id !== nextFindingId &&
            <Text><Text as="span" weight="semibold">Next step.</Text> {finding.action}</Text>}
        </ListItem>)}
      </List>
    </Stack>;
  });
}

function Panel() {
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [request, setRequest] = useState({ graphReview: false });
  const [showCoverage, setShowCoverage] = useState(false);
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
  const findings = (result?.findings ?? []).map((finding, index) => ({
    ...finding,
    action: finding.severity === 'warning' && finding.id !== result.nextFindingId && finding.id !== 'validation'
      ? graph?.actions?.[index] ?? finding.action : finding.action,
  }));
  const nextFinding = findings.find((finding) => finding.id === result?.nextFindingId);
  const citations = result?.kind === 'review' ? [...new Map(result.findings
    .flatMap((finding) => finding.citations)
    .concat(graph?.matches ?? [])
    .map((citation) => [citation.url, citation])).values()] : [];

  return <Stack space="space.150">
    {running && <Spinner label="Reviewing saved Story" />}
    {result && result.kind !== 'review' && <SectionMessage appearance="warning"><Text>{messages[result.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {result?.kind === 'review' && <>
      <SectionMessage appearance={result.recommendation === 'Go' ? 'information' : 'warning'} title={`${result.recommendation} recommendation`}>
        <Text>{result.reason}</Text>
      </SectionMessage>
      {nextFinding && <>
        <Heading as="h3">Start here</Heading>
        <Text>{nextFinding.action}</Text>
      </>}
      <Findings findings={findings} nextFindingId={result.nextFindingId} />
      <Text size="small">{result.automatic} You decide whether to proceed.</Text>
      {graph && <>
        <Heading as="h3">Teamwork Graph comparison</Heading>
        {graph.status === 'unavailable' ? <Text>Teamwork Graph was unavailable for this review.</Text> :
          <Text>Existing Jira candidates: {graph.baselineCount}. Additional readable Graph candidates: {graph.candidateCount}.
            {graph.status === 'partial' ? ' Coverage was partial.' : ''}
            {graph.status === 'complete' && graph.actions && !graph.matches.length ? ' The agent found no additional relevant work in this search.' : ''}</Text>}
        {graph.actions ? <Text size="small">Next steps suggested by the review agent. Verify them before acting.</Text> :
          <Text size="small">Agent suggestions were unavailable. The checklist shows its standard next steps.</Text>}
        {graph.matches.length > 0 && <List type="unordered">
          {graph.matches.map((match) => <ListItem key={match.url}>{match.label}. {match.reason}</ListItem>)}
        </List>}
      </>}
    </>}
    <Button onClick={() => setRequest({ graphReview: false })} isDisabled={running}>Rerun saved Story review</Button>
    {result?.kind === 'review' && <>
      <Button onClick={() => setRequest({ graphReview: true })} isDisabled={running}>Review with Teamwork Graph and AI</Button>
      <Button appearance="subtle" onClick={() => setShowCoverage((visible) => !visible)}>
        {showCoverage ? 'Hide review coverage' : 'Show review coverage'}
      </Button>
      {showCoverage && <List type="unordered">
        {result.coverage.map((line) => <ListItem key={line}>{line}</ListItem>)}
        <ListItem>{result.limits}</ListItem>
        <ListItem>Saved revision {result.revision}.</ListItem>
      </List>}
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
