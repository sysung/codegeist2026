import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Box, Button, Checkbox, Heading, Icon, Inline, Label, Link, List, ListItem, Lozenge, SectionMessage, Spinner, Stack, Text, Tooltip, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';
import { reviewChanges } from './review-changes.js';
import { ComparisonNote } from './ComparisonNote.jsx';

const messages = {
  setup: 'Ask a Jira administrator to configure TicketAdvisor in Apps administration.',
  'out-of-scope': 'TicketAdvisor reviews the configured Story type and backlog status in one project.',
  stale: 'A source changed or is no longer readable. Refresh to check the current Story.',
  unavailable: 'Review unavailable. Check your access and try Refresh again.',
};
const inset = xcss({ paddingInlineStart: 'space.300' });

const advisoryColor = 'color.text.accent.yellow';

function DecisionPath({ path, story, change }) {
  return <>
    {change && <Text><Text as="span" weight="semibold">Changed · </Text>{change.text}
      {' · '}<Link href={path.page.url} openNewTab>{change.revision}</Link>
    </Text>}
    <Text>
      <Text as="span" weight="semibold">Applies to · </Text>{path.match} · {story
        ? <Link href={story.url} openNewTab>{story.label}</Link>
        : 'This Story'}
      {path.via && <> → <Link href={path.via.url} openNewTab>{path.via.label}</Link></>}
      {' → '}<Link href={path.page.url} openNewTab>{story ? path.page.label : 'Confluence'}</Link>
    </Text>
  </>;
}

function FindingGroup({ label, advisory = false, summary, findings, marks, toggle, onCompare, changes }) {
  if (!findings.length) return null;
  const prefix = advisory ? 'ta-warning' : 'ta-met';
  return <Stack space="space.100">
    <Inline alignBlock="center" space="space.100" shouldWrap>
      <Heading as="h3">{advisory
        ? <Text as="span" weight="bold" color={advisoryColor}>{label}</Text>
        : <Lozenge appearance="success">{label}</Lozenge>}</Heading>
      {summary && <Text>{summary}</Text>}
    </Inline>
    {findings.map((finding, index) => <Stack key={finding.id} space="space.0">
      <Inline alignBlock="center" space="space.0">
        <Checkbox id={`${prefix}-${index}`} isChecked={Boolean(marks[finding.id])} onChange={() => toggle(finding.id)} />
        <Label labelFor={`${prefix}-${index}`}>
          <Text as="span" weight="semibold" color={advisory ? advisoryColor : 'color.text.success'}>
            {finding.severity === 'critical' ? `Critical · ${finding.label}` : finding.label}
          </Text>
        </Label>
      </Inline>
      <Box xcss={inset}>
        <Stack space="space.025">
          <Text><Text as="span" weight="semibold">Impact · </Text>{finding.impact}</Text>
          <Text><Text as="span" weight="semibold">{finding.action.endsWith('?') ? 'Question · ' : 'Action · '}</Text>{finding.action}
            {finding.source && !finding.decisionPath && (!finding.history || finding.rates || finding.feedback) && <> · <Link href={finding.source.url} openNewTab>{finding.earliest ? 'Launch decision' : finding.source.label}</Link></>}
          </Text>
          {finding.compareTitles && <Inline>
            <Button appearance="link" spacing="none" onClick={onCompare}>Compare in Evidence</Button>
          </Inline>}
          {finding.counterevidence && <Text><Text as="span" weight="semibold">Counterevidence · </Text>
            “{finding.counterevidence}” · <Link href={finding.source.url} openNewTab>{finding.source.label}</Link>
          </Text>}
          {finding.alternative && <Text><Text as="span" weight="semibold">Saved alternative · </Text>
            {finding.alternative} · <Link href={finding.source.url} openNewTab>{finding.source.label}</Link>
          </Text>}
          {finding.history && <Text>
            <Text as="span" weight="semibold">{finding.history.label} · </Text>
            {finding.history.text}
            {finding.history.source && !finding.decisionPath && <> · <Link href={finding.history.source.url} openNewTab>{finding.history.source.label}</Link></>}
          </Text>}
          {finding.decisionPath && <DecisionPath path={finding.decisionPath} change={changes?.launches.get(finding.decisionPath.page.url)} />}
        </Stack>
      </Box>
    </Stack>)}
  </Stack>;
}

function ScopeComparison({ comparison, basis, onUpdate }) {
  const heading = basis === 'structured' ? 'Teamwork Graph · Same audience, scope and outcome'
    : `${basis === 'ai' ? 'Teamwork Graph · AI comparison' : 'Jira'} · ${comparison.action}`;
  const recheck = Boolean(comparison.note?.changes?.length);
  const note = comparison.note && <ComparisonNote note={comparison.note} label={comparison.items[1].label} onUpdate={onUpdate} />;
  return <Stack space="space.025">
    <Text weight="semibold">{comparison.relation ?? heading}</Text>
    {recheck && note}
    {comparison.items.map(({ request, description, boundary, history, url, label }) => <React.Fragment key={url}>
      <Text>{description ? `Description · “${description}”` : request}{boundary && ` · ${boundary}`} · <Link href={url} openNewTab>{label}</Link></Text>
      {history && <Text>{comparison.titleOnly && 'On that ticket only · '}{history} · <Link href={url} openNewTab>{label}</Link></Text>}
    </React.Fragment>)}
    {!recheck && note}
  </Stack>;
}

function planningFor(review) {
  return review?.findings?.some((f) => f.severity === 'critical') ? null : review?.graph?.planning;
}

function Evidence({ review, story, onUpdate }) {
  const { graph } = review;
  const matches = (graph?.matches ?? []).map((match) => ({
    id: match.url, severity: match.reused ? 'positive' : 'warning', text: `Teamwork Graph · Compare this proposal with “${match.title ?? match.label}”.`,
    citations: [story, match].filter(Boolean), comparison: match.comparison, basis: match.basis,
  }));
  const rank = { critical: 0, warning: 1, positive: 2, context: 3 };
  const planning = planningFor(review);
  const extra = [];
  if (graph?.lead) {
    extra.push({ id: 'lead', severity: 'context', text: `AI · Same need? “${graph.lead.request}”`,
      citations: [graph.lead] });
  }
  const demand = planning?.demand;
  if (demand) {
    extra.push({ id: 'premise', severity: 'warning', text: `Assumption to test · “${demand.premise}” · How often does it prevent the outcome?`, citations: [demand.source] });
  }
  const feedback = review.findings.find(item => item.feedback && item.alternative);
  const alternative = feedback ?? planning;
  if (alternative?.alternative) {
    extra.push({ id: 'alternative', severity: feedback?.severity ?? 'context', text: `Alternative in this Story · ${alternative.alternative}`, citations: [alternative.source] });
  }
  const prior = planning?.history;
  if (prior && !prior.inComparison) {
    const date = review.findings.find((item) => item.earliest && item.source.url === prior.source?.url);
    extra.push({ id: 'history', severity: date ? 'warning' : 'context', text: `${prior.label} · ${prior.text} ${prior.question}`,
      citations: [prior.via, prior.source].filter(Boolean) });
  }
  const rows = [...matches, ...review.observations, ...extra].sort((a, b) => rank[a.severity] - rank[b.severity]);
  const unique = [...new Map(rows.map((row) => [JSON.stringify([row.text, row.citations.map((c) => c.url)]), row])).values()];
  if (!unique.length) return <Text>No supporting sources were found for this Story.</Text>;
  return <List type="unordered">{unique.map((row) => <ListItem key={row.id}>
    {row.decisionPath ? <Stack space="space.025">
      <Text>{row.text}</Text>
      <DecisionPath path={row.decisionPath} story={story} change={review.changes?.launches.get(row.decisionPath.page.url)} />
    </Stack> : row.comparison ? <ScopeComparison comparison={row.comparison} basis={row.basis} onUpdate={onUpdate} /> : <Text>{row.text}
      {row.citations.map((source) => <React.Fragment key={source.url}>{' · '}<Link href={source.url} openNewTab>{source.label}</Link></React.Fragment>)}
    </Text>}
  </ListItem>)}</List>;
}

function Panel() {
  const [review, setReview] = useState(null);
  const [run, setRun] = useState({});
  const [tab, setTab] = useState('Review');
  const [marks, setMarks] = useState({});
  const busy = useRef(true);
  const previous = useRef(null);
  useEffect(() => {
    let active = true;
    invoke(run.edit ? 'updateComparison' : 'getReview', run.edit).catch(() => ({ kind: 'unavailable' })).then((value) => {
      if (!active) return;
      busy.current = false;
      setMarks({});
      const changes = reviewChanges(previous.current, value);
      const { snapshot, issueId, storyUrl, revision } = value ?? {};
      previous.current = snapshot ? { ...snapshot, issueId, storyUrl, revision } : null;
      setReview({ ...value, changes });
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
  const findings = review?.findings ?? [];
  const story = findings.flatMap((item) => item.citations).find((source) => source.url === review.storyUrl);
  const met = findings.filter((f) => f.severity === 'positive');
  const planning = planningFor(review);
  const changedSources = valid ? new Set([...review.observations, ...(review.graph?.matches ?? [])]
    .flatMap(row => row.comparison?.note?.changes?.map(change => change.source.label) ?? [])) : null;
  const warnings = [
    ...findings.filter((f) => f.severity === 'critical'),
    ...findings.filter((f) => f.severity === 'warning').map(f => (f.rates || f.feedback) && planning ? { ...f, ...planning } : f),
    ...[planning?.demand].filter(Boolean),
    ...(review?.graph?.matches ?? []).filter(match => !match.reused).map((match) => ({
      id: match.url, label: `Possible overlap with ${match.label}`, impact: match.comparison?.impact ?? 'Check the related Story’s scope.',
      action: match.comparison?.action ?? 'Compare both requests.', source: match,
    })),
  ];
  const limited = valid && (review.changes?.missing || !review.coverageComplete || review.graph?.status !== 'complete' || !review.graph?.compared);
  const toggle = (id) => setMarks((previous) => ({ ...previous, [id]: !previous[id] }));
  return <Stack space="space.050">
    {review ? <Inline spread="space-between" alignBlock="center" space="space.100" shouldWrap>
      <Inline space="space.050">
        {valid && ['Review', 'Evidence'].map((name) => <Button key={name} spacing="compact"
          appearance="subtle" isSelected={tab === name} onClick={() => setTab(name)}>{name}</Button>)}
        {limited && <Tooltip content="Some comparisons are missing. Check prior work before planning.">
          <Button appearance="subtle" spacing="compact" onClick={() => setTab('Evidence')}>
            <Icon glyph="warning" label="Limited evidence. Check prior work before planning." size="small" />
          </Button>
        </Tooltip>}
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
    {review?.noteProblem && <Text color={advisoryColor}>{review.noteProblem}</Text>}
    {story && review.changes?.story && <Text>
      <Text as="span" weight="semibold">Story changed · </Text>{review.changes.story}
      {' · '}<Link href={story.url} openNewTab>{story.label}</Link>
    </Text>}
    {review?.changes?.missing && !findings.some(f => f.id === 'launch-gap' || f.id === 'decision') &&
      <Text color={advisoryColor}>A previous launch check could not be repeated.</Text>}
    {valid && (tab === 'Review' ? <Stack space="space.150">
        {changedSources.size > 0 && <Inline alignBlock="center" space="space.100" shouldWrap>
          <Text color={advisoryColor}>Evidence changed for {[...changedSources].join(', ')}.</Text>
          <Button appearance="link" spacing="none" onClick={() => setTab('Evidence')}>Recheck my notes</Button>
        </Inline>}
        <FindingGroup label="Warnings" advisory findings={warnings} marks={marks} toggle={toggle} changes={review.changes} onCompare={() => setTab('Evidence')} />
        <FindingGroup label="Checks met" findings={met} marks={marks} toggle={toggle} changes={review.changes}
          summary={!warnings.length ? (limited ? 'Checks cover only the evidence shown.' : 'No intake warnings in the evidence reviewed.') : null} />
        {!warnings.length && !met.length && <Text>No intake checks confirmed yet.</Text>}
    </Stack> : <Evidence review={review} story={story} onUpdate={refresh} />)}
  </Stack>;
}

ForgeReconciler.render(<Panel />);
