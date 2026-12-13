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
  const [generation, setGeneration] = useState(0);
  const [showCoverage, setShowCoverage] = useState(false);
  useEffect(() => {
    let active = true;
    setRunning(true);
    setResult(null);
    invoke('getReview').then(
      (value) => { if (active) setResult(value); },
      () => { if (active) setResult({ kind: 'unavailable' }); },
    ).finally(() => { if (active) setRunning(false); });
    return () => { active = false; };
  }, [generation]);

  const citations = result?.kind === 'review' ? [...new Map(result.findings
    .flatMap((finding) => finding.citations)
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
        {result.findings.map((finding) => <ListItem key={finding.id}>
          <Text><Text as="span" weight="semibold">{finding.title}.</Text> {finding.detail}</Text>
        </ListItem>)}
      </List>
      <Text size="small">{result.automatic} You decide whether to proceed.</Text>
    </>}
    <Button onClick={() => setGeneration((value) => value + 1)} isDisabled={running}>Rerun saved Story review</Button>
    {result?.kind === 'review' && <>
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
