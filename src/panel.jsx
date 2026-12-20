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

function Questions({ review, view, navigate, refresh }) {
  const { questions, receipts, limited } = review;
  const evidence = view.tab === 'Evidence';
  const selected = questions.find(item => item.id === view.id);
  const ordered = selected ? [selected, ...questions.filter(item => item !== selected)] : questions;
  // Rebuild this list on a new selection. Moving existing Forge nodes can
  // otherwise reverse the siblings that follow the selected question.
  return <Stack key={selected?.id ?? 'all'} space="space.100">
    {!questions.length && !limited && !evidence && <Inline>
      <Tooltip content="No open questions in the checks run. You decide whether to proceed.">
        <Lozenge appearance="success">All good</Lozenge>
      </Tooltip>
    </Inline>}
    {limited && <Text color="color.text.subtle">{review.uncertainMatch
      ? 'A possible match lacked enough detail to confirm an overlap.'
      : questions.length
      ? 'Some related work could not be checked.'
      : 'No questions came up, but some related work could not be checked.'}</Text>}
    {ordered.map(item => {
      const number = questions.indexOf(item) + 1;
      return <Stack key={item.id} space="space.050">
        <Text weight="semibold" color={evidence ? 'color.text' : 'color.text.accent.yellow'}>{number}. {item.title}</Text>
        {evidence ? <Evidence item={item} refresh={refresh} /> : <Text>{item.why}</Text>}
        <Inline>
          <Button appearance="link" spacing="none" onClick={() => navigate(evidence ? 'Review' : 'Evidence', item.id)}>
            {evidence ? 'Back to question ' : 'View evidence '}{number}
          </Button>
        </Inline>
      </Stack>;
    })}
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
    invoke(run.edit ? 'updateComparison' : 'getReview', run.edit).catch(() => ({ kind: 'unavailable' })).then((value) => {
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
  function refresh(edit) {
    if (busy.current) return;
    busy.current = true;
    setReview(null);
    setRun({ edit });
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
    {valid && <Questions review={review} view={view} navigate={navigate} refresh={refresh} />}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
