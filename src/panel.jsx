import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Link, List, ListItem, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'The saved issue changed while the review was running. Rerun to review its current revision.',
  unavailable: 'The review is unavailable. Check your Jira and Confluence access and rerun.',
};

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
  const citations = result?.kind === 'review' ? [...new Map(result.findings
    .flatMap((finding) => finding.citations)
    .concat(graph?.matches ?? [])
    .filter((citation) => citation.url !== result.storyUrl)
    .map((citation) => [citation.url, citation])).values()] : [];

  return <Stack space="space.150">
    {running && <Spinner label="Reviewing saved Story" />}
    {result && result.kind !== 'review' && <SectionMessage appearance="warning"><Text>{messages[result.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {result?.kind === 'review' && <>
      <SectionMessage appearance={result.recommendation === 'Go' ? 'information' : 'warning'} title={`${result.recommendation} recommendation`}>
        <Text>{result.reason}</Text>
      </SectionMessage>
      <List type="unordered">
        {result.findings.map((finding, index) => <ListItem key={finding.id}>
          <Text><Text as="span" weight="semibold">{finding.title}.</Text> {finding.detail} <Text as="span" weight="semibold">Next.</Text> {graph?.actions?.[index] ?? finding.action}</Text>
        </ListItem>)}
      </List>
      <Text size="small">{result.automatic} You decide whether to proceed.</Text>
      {graph && <>
        <Heading as="h3">Teamwork Graph comparison</Heading>
        {graph.status === 'unavailable' ? <Text>Teamwork Graph was unavailable for this review.</Text> :
          <Text>Existing Jira candidates: {graph.baselineCount}. Additional readable Graph candidates: {graph.candidateCount}.
            {graph.status === 'partial' ? ' Coverage was partial.' : ''}
            {graph.actions && !graph.matches.length ? ' The agent found no additional relevant work.' : ''}</Text>}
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
            <Link href={citation.url} openNewTab>{citation.label}</Link>
          </ListItem>)}
        </List>
      </>}
    </>}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
