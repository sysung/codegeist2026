import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Button, Heading, Icon, Inline, Link, Lozenge, SectionMessage, Spinner, Stack, Text, Tooltip } from '@forge/react';
import { invoke } from '@forge/bridge';
import { trackDecisions } from './review-changes.js';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'A source changed or is no longer readable. Refresh to check the current Story.',
  unavailable: 'Review unavailable. Check your access and try Refresh again.',
};

function SourceLinks({ facts }) {
  const [open, setOpen] = useState(null);
  // Keep distinct Confluence sections, but link a repeated destination once.
  const links = new Map();
  for (const { source, text } of facts) {
    if (!links.has(source.url)) links.set(source.url, { source, passages: new Set() });
    links.get(source.url).passages.add(source.location ? source.location + ' · ' + text : text);
  }
  return [...links.values()].map(({ source, passages }) => {
    const expanded = open === source.url;
    const action = expanded ? 'Hide evidence' : 'Show evidence';
    return <Stack key={source.url} space="space.050">
      <Inline alignBlock="center" space="space.050">
        <Tooltip content={action}>
          <Button appearance="subtle" spacing="compact" onClick={() => setOpen(expanded ? null : source.url)}>
            <Icon glyph={expanded ? 'chevron-down' : 'chevron-right'} size="small" label={action + ' for ' + source.label} />
          </Button>
        </Tooltip>
        <Link href={source.url} openNewTab>{source.label}</Link>
      </Inline>
      {expanded && <Stack space="space.050">
        {[...passages].map(line => <Text key={line}>{line}</Text>)}
        {source.revision && <Text size="small" color="color.text.subtle">Revision · {source.revision}</Text>}
      </Stack>}
    </Stack>;
  });
}

function Questions({ review, toggleDismissal, focusToken }) {
  const { questions, limited } = review;
  return <Stack space="space.300">
    {!questions.length && !limited && <Inline>
      <Tooltip content="No open questions in the checks run. You decide whether to proceed.">
        <Lozenge appearance="success">All good</Lozenge>
      </Tooltip>
    </Inline>}
    {limited && <Text color="color.text.subtle">{review.gaps?.length
      ? review.gaps.join(' ')
      : questions.length
      ? 'Some related work could not be checked.'
      : 'No questions came up, but some related work could not be checked.'}</Text>}
    {questions.map(item => item.dismissed ? (
      <Inline key={item.id} space="space.150" spread="space-between" alignBlock="center" shouldWrap>
        <Text color="color.text.subtle">{questions.length > 1 ? item.title + ' · Dismissed' : 'Question dismissed'}</Text>
        <Button iconBefore="undo" autoFocus={focusToken === item.dismissalToken}
          onClick={() => toggleDismissal(item)}>Undo</Button>
      </Inline>
    ) : (
      <Stack key={item.id} space="space.100">
        <Heading as="h3" size="small">{item.title}</Heading>
        <Text>{item.why}</Text>
        <Inline space="space.150" rowSpace="space.100" alignBlock="end" spread="space-between" shouldWrap>
          <Stack space="space.050">
            <SourceLinks facts={item.facts} />
          </Stack>
          {item.dismissalToken && <Tooltip content="Hide for me for 12 hours or until the evidence changes">
            <Button autoFocus={focusToken === item.dismissalToken}
              onClick={() => toggleDismissal(item)}>Dismiss</Button>
          </Tooltip>}
        </Inline>
      </Stack>
    ))}
  </Stack>;
}

function Panel() {
  const [review, setReview] = useState(null);
  const [run, setRun] = useState({});
  const busy = useRef(true);
  const previous = useRef(null);
  useEffect(() => {
    let active = true;
    let expiryTimer;
    const operation = run.dismissal ? 'updateDismissal' : 'getReview';
    invoke(operation, run.dismissal).catch(() => ({ kind: 'unavailable' })).then((value) => {
      if (!active) return;
      busy.current = false;
      if (value?.kind === 'review') {
        previous.current = trackDecisions(previous.current, value);
        setReview({ ...value, limited: value.limited || previous.current.missing });
        if (value.dismissalRefreshAfter > 0) {
          expiryTimer = setTimeout(() => { if (active) refresh(); }, value.dismissalRefreshAfter);
        }
      } else {
        setReview(value ?? { kind: 'unavailable' });
      }
    });
    return () => {
      active = false;
      clearTimeout(expiryTimer);
    };
  }, [run]);
  function refresh(dismissal) {
    if (busy.current) return;
    busy.current = true;
    setReview(null);
    setRun({ dismissal });
  }
  function toggleDismissal(item) {
    refresh({ token: item.dismissalToken, dismissed: !item.dismissed });
  }
  const valid = review?.kind === 'review';
  const focusToken = run.dismissal?.token;
  const focusRefresh = Boolean(focusToken && !review?.questions?.some(item => item.dismissalToken === focusToken));
  return <Stack space="space.100">
    {review ? <Inline alignInline="end" alignBlock="center" space="space.100" shouldWrap>
        {valid && <Inline alignBlock="center" space="space.050">
          <Icon glyph="information" label="" size="small" />
          <Text size="small"><Link href="https://www.atlassian.com/trust/atlassian-intelligence" openNewTab>Uses AI. Verify results.</Link></Text>
        </Inline>}
        <Tooltip content={['Refresh review and evidence', review.automatic].filter(Boolean).join(' · ')}>
          <Button spacing="compact" autoFocus={focusRefresh} onClick={() => refresh()}>
            <Icon glyph="refresh" label="Refresh review and evidence" size="small" />
          </Button>
        </Tooltip>
    </Inline> : <Spinner label="Checking the Story and related work" />}
    {review && !valid && <SectionMessage appearance="warning"><Text>{messages[review.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {review?.dismissalProblem && <Text color="color.text.accent.yellow">{review.dismissalProblem}</Text>}
    {review?.dismissalReadProblem && <Text color="color.text.accent.yellow">{review.dismissalReadProblem}</Text>}
    {valid && <Questions review={review} toggleDismissal={toggleDismissal} focusToken={focusToken} />}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
