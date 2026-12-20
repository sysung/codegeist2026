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

// Only fixed field labels go into browser history. Keep verified section links intact.
function evidenceHref(url, sources) {
  if (url.includes('#')) return url;
  const labels = new Set();
  for (const { field, location, intro } of sources) {
    if (field === 'not before') labels.add('Not before:');
    if (field === 'decision') labels.add('Decision:');
    if (field === 'launch conditions confirmed for') labels.add('Launch conditions confirmed for:');
    if (!url.includes('/browse/')) continue;
    const heading = location?.replace(/^Description › /, '');
    if (heading === 'Jira acceptance criteria' || heading === 'Acceptance criteria') labels.add('Acceptance criteria');
    else if (['Proposed date', 'Owner recommendation', 'Success threshold', 'Validation', 'Visibility',
      'Scope', 'Audience', 'Outcome', 'User need', 'Decision', 'Reuse', 'Evidence', 'Counterevidence'].includes(heading)) labels.add(heading + ':');
    if (['Description', 'User need', 'Outcome'].includes(heading) && ['I want', 'I need', 'I would like'].includes(intro)) {
      labels.add(intro);
    }
  }
  return labels.size ? url + '#:~:' + [...labels].map(label => 'text=' + encodeURIComponent(label)).join('&') : url;
}

function revisionLabel(revision) {
  const ms = /^\d{4}-\d\d-\d\dT/.test(revision) ? Date.parse(revision) : NaN;
  return Number.isFinite(ms) ? 'Jira · ' + new Date(ms).toUTCString() : revision;
}

function SourceLinks({ facts }) {
  const [open, setOpen] = useState(new Set());
  function toggle(url) {
    setOpen(current => {
      const next = new Set(current);
      if (!next.delete(url)) next.add(url);
      return next;
    });
  }
  // Keep distinct Confluence sections, but link a repeated destination once.
  const links = new Map();
  for (const { source, text } of facts) {
    if (!links.has(source.url)) links.set(source.url, { source, sources: [], passages: new Set() });
    links.get(source.url).sources.push(source);
    links.get(source.url).passages.add(source.location ? source.location + ' · ' + text : text);
  }
  return [...links.values()].map(({ source, sources, passages }) => {
    const expanded = open.has(source.url);
    const action = expanded ? 'Hide evidence' : 'Show evidence';
    return <Stack key={source.url} space="space.050">
      <Inline alignBlock="start" space="space.050">
        <Tooltip position="top" content={action}>
          <Button appearance="subtle" spacing="compact" onClick={() => toggle(source.url)}>
            <Icon glyph={expanded ? 'chevron-down' : 'chevron-right'} size="small" label={action + ' for ' + source.label} />
          </Button>
        </Tooltip>
        <Link href={evidenceHref(source.url, sources)} openNewTab>{source.label}</Link>
      </Inline>
      {expanded && <Stack space="space.050">
        {[...passages].map(line => <Text key={line}>{line}</Text>)}
        {source.revision && <Text size="small" color="color.text.subtle">{revisionLabel(source.revision)}</Text>}
      </Stack>}
    </Stack>;
  });
}

function Questions({ review, toggleDismissal, focusToken, pending }) {
  const { questions, limited } = review;
  return <Stack space="space.300">
    {!questions.length && !limited && <Inline alignBlock="center" space="space.100" shouldWrap>
      <Lozenge appearance="success">All good</Lozenge>
      <Text color="color.text.subtle">This review found no open questions.</Text>
    </Inline>}
    {limited && (!review.dismissalProblem || review.gaps?.length > 0) && <Text color="color.text.subtle">
      {review.gaps?.join(' ') || 'Some related work could not be checked.'}
    </Text>}
    {review.changes?.map(({ source, text }) => <Text key={source.url} size="small">
      {text} <Link href={source.url} openNewTab>{source.label}</Link> · {revisionLabel(source.revision)}
    </Text>)}
    {questions.map(item => item.dismissed ? (
      <Inline key={item.dismissalToken ?? item.id} space="space.150" spread="space-between" alignBlock="center" shouldWrap>
        <Text color="color.text.subtle">{item.unconfirmed ? 'Could not verify dismissal for ' + item.title
          : questions.length > 1 ? [item.title, item.context, 'Dismissed for you'].filter(Boolean).join(' · ') : 'Dismissed for you'}</Text>
        <Button isDisabled={pending} iconBefore="undo" autoFocus={focusToken === item.dismissalToken}
          onClick={() => toggleDismissal(item)}>{pending && focusToken === item.dismissalToken ? 'Restoring…' : 'Undo'}</Button>
      </Inline>
    ) : (
      <Stack key={item.dismissalToken ?? item.id} space="space.100">
        <Heading as="h3" size="small">{[item.title, item.context].filter(Boolean).join(' · ')}</Heading>
        <Text>{item.why}</Text>
        <Inline space="space.150" rowSpace="space.100" alignBlock="end" spread="space-between" shouldWrap>
          <Stack space="space.050">
            <SourceLinks facts={item.facts} />
          </Stack>
          {item.dismissalToken && <Tooltip content="Hide for me for 12 hours or until the evidence changes">
            <Button isDisabled={pending} autoFocus={focusToken === item.dismissalToken}
              onClick={() => toggleDismissal(item)}>{pending && focusToken === item.dismissalToken ? 'Dismissing…' : 'Dismiss for me'}</Button>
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
        const { missing, changes } = previous.current;
        const gaps = missing ? [...(value.gaps ?? []), 'An earlier decision is no longer available for comparison.'] : value.gaps;
        setReview({ ...value, limited: value.limited || missing, gaps, changes });
        if (value.dismissalRefreshAfter > 0) {
          expiryTimer = setTimeout(() => { if (active) refresh(); }, value.dismissalRefreshAfter);
        }
      } else {
        if (previous.current) previous.current = { ...previous.current, pages: new Map(), revision: null, changes: [] };
        setReview(value ?? { kind: 'unavailable' });
      }
    });
    return () => {
      active = false;
      clearTimeout(expiryTimer);
    };
  }, [run]);
  function refresh(dismissal, manual = false) {
    if (busy.current) return;
    busy.current = true;
    if (!dismissal) setReview(null);
    setRun({ dismissal, manual });
  }
  function toggleDismissal(item) {
    refresh({ token: item.dismissalToken, dismissed: !item.dismissed });
  }
  const valid = review?.kind === 'review';
  const focusToken = run.dismissal?.token;
  const focusRefresh = run.manual || Boolean(focusToken && !review?.questions?.some(item => item.dismissalToken === focusToken));
  return <Stack space="space.100">
    {review ? <Inline alignInline="end" alignBlock="center" space="space.100" shouldWrap>
        {valid && <Inline alignBlock="center" space="space.050">
          <Icon glyph="information" label="" size="small" />
          <Text size="small"><Link href="https://www.atlassian.com/trust/atlassian-intelligence" openNewTab>Uses AI. Verify results.</Link></Text>
        </Inline>}
        <Tooltip position="top" content={['Refresh review and evidence', review.automatic].filter(Boolean).join(' · ')}>
          <Button spacing="compact" isDisabled={busy.current} autoFocus={focusRefresh} onClick={() => refresh(undefined, true)}>
            <Icon glyph="refresh" label="Refresh review and evidence" size="small" />
          </Button>
        </Tooltip>
    </Inline> : <Spinner label="Checking the Story and related work" />}
    {review && !valid && <SectionMessage appearance="warning"><Text>{messages[review.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {review?.dismissalProblem && <Text color="color.text.accent.yellow">{review.dismissalProblem}</Text>}
    {review?.dismissalReadProblem && <Text color="color.text.accent.yellow">{review.dismissalReadProblem}</Text>}
    {valid && <Questions review={review} toggleDismissal={toggleDismissal} focusToken={focusToken} pending={busy.current} />}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
