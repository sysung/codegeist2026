import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Link, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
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

  return <Stack space="space.200">
    <Heading as="h2">TicketAdvisor</Heading>
    <Text>Advice for the product owner. You decide whether to proceed. Jira creation and transitions remain available.</Text>
    <Button onClick={() => setGeneration((value) => value + 1)} isDisabled={running}>Rerun saved Story review</Button>
    {running && <Spinner label="Reviewing saved Story" />}
    {result && result.kind !== 'review' && <SectionMessage appearance="warning"><Text>{messages[result.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {result?.kind === 'review' && <>
      <SectionMessage appearance={result.recommendation === 'Go' ? 'information' : 'warning'} title={`${result.recommendation} recommendation`}>
        <Text>{result.reason}</Text>
      </SectionMessage>
      <Text>{result.automatic} Saved revision {result.revision}.</Text>
      {result.findings.map((finding) => <Stack key={finding.id} space="space.100">
        <Heading as="h3">{finding.title}</Heading>
        <Lozenge appearance={finding.state === 'Incomplete' || finding.state === 'Unverified' ? 'moved' : 'default'}>{finding.state}</Lozenge>
        <Text>{finding.detail}</Text>
        {finding.citations.map((citation, index) => <Stack key={`${citation.url}-${index}`} space="space.050">
          <Link href={citation.url} openNewTab>{citation.label}</Link>
          <Text>{String(citation.revision)}</Text>
          <Text>{citation.passage || 'No description passage is available.'}</Text>
        </Stack>)}
      </Stack>)}
      <Heading as="h3">Coverage and uncertainty</Heading>
      {result.coverage.map((line) => <Text key={line}>{line}</Text>)}
      <Text>{result.limits}</Text>
      <Text>Access and revisions were checked during this review. Rerun after changing the Story or its sources. A source link always enforces its own permissions when opened.</Text>
    </>}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
