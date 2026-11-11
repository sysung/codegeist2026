import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Link, Lozenge, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const unavailable = {
  setup: 'Ask a Jira administrator to configure Decision Relay for this component.',
  'no-accepted-decision': 'The configured page does not contain a current accepted decision for this component.',
  source: 'Decision evidence is unavailable. Check your source access and that Confluence is connected.',
};

function Panel() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    invoke('getDecision').then(
      (value) => { if (active) setResult(value); },
      () => { if (active) setResult({ kind: 'unavailable', reason: 'source' }); },
    );
    return () => { active = false; };
  }, []);

  if (!result) return <Spinner label="Loading decision" />;
  if (result.kind === 'out-of-scope') return <Text>This issue is outside the enrolled component.</Text>;
  if (result.kind !== 'decision') return <Text>{unavailable[result.reason] ?? unavailable.source}</Text>;

  const { id, owner, passage, version, url } = result.decision;
  return (
    <Stack space="space.100">
      <Lozenge appearance="success">Accepted decision</Lozenge>
      <Heading as="h3">{id}</Heading>
      <Text>{passage}</Text>
      <Text>Owner: {owner} · Confluence version {version}</Text>
      <Link href={url} openNewTab>Open decision in Confluence</Link>
    </Stack>
  );
}

ForgeReconciler.render(<Panel />);
