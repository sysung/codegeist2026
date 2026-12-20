import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Button, Icon, Inline, Link, Lozenge, SectionMessage, Spinner, Stack, Text, Tooltip } from '@forge/react';
import { invoke } from '@forge/bridge';
import { trackDecisions } from './review-changes.js';
import { ComparisonNote } from './ComparisonNote.jsx';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'A source changed or is no longer readable. Refresh to check the current Story.',
  unavailable: 'Review unavailable. Check your access and try Refresh again.',
};

function Citation({ fact }) {
  const { text, source } = fact;
  return <Text>
    {source.location && <Text as="span" weight="semibold">{source.location} · </Text>}
    {text} <Link href={source.url} openNewTab>{source.label}</Link>
  </Text>;
}

function Evidence({ item, refresh }) {
  const note = item.note && <ComparisonNote note={item.note} label={item.note.targetTitle} onUpdate={refresh} />;
  const changed = Boolean(item.note?.changes?.length);
  return <Stack space="space.050">
    {changed && note}
    {item.facts.map((fact, index) => <Citation key={index} fact={fact} />)}
    {!changed && note}
  </Stack>;
}

function Questions({ review, view, navigate, refresh, toggleDismissal }) {
  const { questions, receipts, limited } = review;
  const [expanded, setExpanded] = useState(false);
  const evidence = view.tab === 'Evidence';
  const open = questions.filter(item => !item.dismissed);
  const dismissed = questions.filter(item => item.dismissed);
  const numbered = [...open, ...dismissed];
  const selected = numbered.find(item => item.id === view.id);
  const showDismissed = evidence || expanded || selected?.dismissed;
  const visible = showDismissed ? numbered : open;
  const ordered = selected ? [selected, ...visible.filter(item => item !== selected)] : visible;
  // Rebuild this list on a new selection. Moving existing Forge nodes can
  // otherwise reverse the siblings that follow the selected question.
  return <Stack key={selected?.id ?? 'all'} space="space.100">
    {!questions.length && !limited && !evidence && <Inline>
      <Tooltip content="No open questions in the checks run. You decide whether to proceed.">
        <Lozenge appearance="success">All good</Lozenge>
      </Tooltip>
    </Inline>}
    {limited && <Text color="color.text.subtle">{review.gaps?.length
      ? review.gaps.join(' ')
      : questions.length
      ? 'Some related work could not be checked.'
      : 'No questions came up, but some related work could not be checked.'}</Text>}
    {!evidence && !open.length && dismissed.length > 0 && !limited && <Text>No open questions.</Text>}
    {ordered.map(item => {
      const number = numbered.indexOf(item) + 1;
      return <Stack key={item.id} space="space.050">
        <Text weight="semibold" color={item.dismissed ? 'color.text.subtle' : evidence ? 'color.text' : 'color.text.accent.yellow'}>
          {number}. {item.title}{item.dismissed && ' · Dismissed'}
        </Text>
        {evidence ? <Evidence item={item} refresh={refresh} /> : <>
          <Text>{item.why}</Text>
          {item.next && <Text><Text as="span" weight="semibold">Next · </Text>{item.next}</Text>}
        </>}
        <Inline space="space.150" alignBlock="center" shouldWrap>
          <Button appearance="link" spacing="none" onClick={() => navigate(evidence ? 'Review' : 'Evidence', item.id)}>
            {evidence ? 'Back to question ' : 'View evidence '}{number}
          </Button>
          {item.dismissalToken && <Tooltip content={item.dismissed ? 'Show this question again' : 'Hide for me for 12 hours or until the evidence changes'}>
            <Button appearance="subtle" spacing="compact" onClick={() => toggleDismissal(item)}>
              {item.dismissed ? 'Restore' : 'Dismiss'}
            </Button>
          </Tooltip>}
        </Inline>
      </Stack>;
    })}
    {!evidence && dismissed.length > 0 && <Inline>
      <Button appearance="link" spacing="none" onClick={() => {
        setExpanded(!showDismissed);
        navigate('Review');
      }}>{showDismissed ? 'Hide dismissed' : 'Show dismissed'} ({dismissed.length})</Button>
    </Inline>}
    {evidence && receipts.map((row, index) => <Citation key={index} fact={row} />)}
    {evidence && !questions.length && <>
      {!limited && !receipts.length && <Text>No differences to show for <Link href={review.story.url} openNewTab>{review.story.label}</Link>.</Text>}
      <Inline><Button appearance="link" spacing="none" onClick={() => navigate('Review')}>Back to review</Button></Inline>
    </>}
  </Stack>;
}

function Panel() {
  const [review, setReview] = useState(null);
  const [run, setRun] = useState({});
  const [view, setView] = useState({ tab: 'Review' });
  const busy = useRef(true);
  const previous = useRef(null);
  const navigate = (tab, id) => setView({ tab, id });
  useEffect(() => {
    let active = true;
    const operation = run.dismissal ? 'updateDismissal' : run.edit ? 'updateComparison' : 'getReview';
    invoke(operation, run.dismissal ?? run.edit).catch(() => ({ kind: 'unavailable' })).then((value) => {
      if (!active) return;
      busy.current = false;
      if (value?.kind === 'review') {
        previous.current = trackDecisions(previous.current, value);
        setReview({ ...value, limited: value.limited || previous.current.missing });
      } else {
        setReview(value ?? { kind: 'unavailable' });
      }
    });
    return () => { active = false; };
  }, [run]);
  function refresh(edit, dismissal) {
    if (busy.current) return;
    busy.current = true;
    setReview(null);
    setRun({ edit, dismissal });
  }
  function toggleDismissal(item) {
    navigate(view.tab, item.dismissed ? item.id : undefined);
    refresh(undefined, { token: item.dismissalToken, dismissed: !item.dismissed });
  }
  const valid = review?.kind === 'review';
  return <Stack space="space.100">
    {review ? <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
      <Inline space="space.050">
        {valid && ['Review', 'Evidence'].map(name => <Button key={name} spacing="compact"
          appearance="subtle" isSelected={view.tab === name} onClick={() => navigate(name)}>{name}</Button>)}
      </Inline>
      <Inline alignBlock="center" space="space.100">
        {valid && <Inline alignBlock="center" space="space.050">
          <Icon glyph="information" label="" size="small" />
          <Text size="small"><Link href="https://www.atlassian.com/trust/atlassian-intelligence" openNewTab>Uses AI. Verify results.</Link></Text>
        </Inline>}
        <Tooltip content="Refresh review and evidence">
          <Button spacing="compact" onClick={() => refresh()}>
            <Icon glyph="refresh" label="Refresh review and evidence" size="small" />
          </Button>
        </Tooltip>
      </Inline>
    </Inline> : <Spinner label="Checking the Story and related work" />}
    {review && !valid && <SectionMessage appearance="warning"><Text>{messages[review.kind] ?? messages.unavailable}</Text></SectionMessage>}
    {review?.noteProblem && <Text color="color.text.accent.yellow">{review.noteProblem}</Text>}
    {review?.dismissalProblem && <Text color="color.text.accent.yellow">{review.dismissalProblem}</Text>}
    {valid && <Questions review={review} view={view} navigate={navigate} refresh={refresh} toggleDismissal={toggleDismissal} />}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
