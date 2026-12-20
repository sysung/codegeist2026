import { documentText, issueCitation, namedFields, storyInputs, storyQuote } from './advisor.js';

function excerpt(value, length = 180) {
  const text = storyQuote(value, length);
  return text && !/\b(passwords?|secrets?|tokens?|credentials?|private keys?|api keys?|confidential)\b/i.test(text)
    ? text : null;
}

function date(value) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
}

function sourceFor(issue) {
  const source = issueCitation(issue);
  if (!source) return null;
  return { ...source, label: excerpt(issue.fields.summary, 200) || 'Open Jira Story' };
}

function fact(source, text) {
  return source?.url && text ? { source, text } : null;
}

function quote(value) {
  return '“' + value.replace(/[.!?]$/, '') + '”';
}

function question(id, title, why, facts, note) {
  return { id, title, why, facts: facts.filter(Boolean), note };
}

function requestFact(issue, item) {
  const values = storyInputs(issue);
  const request = excerpt(values['user need']) || excerpt(item.description) || excerpt(issue.fields.summary);
  const detail = excerpt(values['acceptance criteria']) || request;
  const boundary = excerpt(item.boundary);
  const text = [detail, boundary !== detail && boundary].filter(Boolean).map(value => quote(value) + '.').join(' ');
  return fact(sourceFor(issue), text || 'Only the title was available for comparison.');
}

function comparisonQuestion(row, issue, other, relation, reused) {
  const { items, titleOnly } = row.comparison;
  const target = sourceFor(other);
  const current = sourceFor(issue);
  if (!target || !current) return null;
  const saved = row.comparison.note;
  const note = saved && { ...saved, targetTitle: target.label, changes: saved.changes?.map(change => ({
    ...change, source: change.source.url === current.url ? current : target,
  })) };
  const id = 'pair-' + other.id;
  const facts = [requestFact(issue, items[0]), requestFact(other, items[1])];
  const otherTitle = quote(target.label);
  const fields = storyInputs(issue);
  const outcome = excerpt(fields.outcome);
  const shared = outcome && outcome === storyInputs(other).outcome;
  const history = items[1].history;
  if (history) {
    const vote = /^Owner recommendation · (Go|No-go|Clarify)$/i.exec(history);
    facts.push(fact(target, vote ? 'The owner recorded ' + vote[1] + ' on this related ticket.'
      : 'The related ticket records ' + quote(history) + '.'));
  }
  if (reused && !note?.changes?.length) return null;
  if (note?.changes?.length) {
    return question(id, note.choice === 'reuse' ? 'What can the team still reuse?' : 'Do these requests still need separate work?',
      'The information behind your comparison with ' + otherTitle + ' has changed.', facts, note);
  }
  if (relation) {
    const directions = row.comparison.directions;
    const why = directions?.length === 1
      ? 'Jira says this ticket ' + directions[0] + ' ' + otherTitle + '.'
      : 'Jira records more than one relationship with ' + otherTitle + '.';
    facts.unshift(fact(current, directions.map(direction => 'This ticket ' + direction + ' ' + otherTitle + '.').join(' ')));
    return question(id, relation.action, why, facts, note);
  }
  const need = excerpt(fields['user need'], 105);
  const otherNeed = excerpt(storyInputs(other)['user need'], 105);
  const reason = shared ? 'One change might meet the goal both tickets describe as ' + quote(outcome) + '.'
    : need && otherNeed ? 'This ticket asks for ' + quote(need) + '. The other asks for ' + quote(otherNeed) + '.'
      : titleOnly ? 'The titles share wording. The two requests may still require different changes.'
        : 'The requests may overlap. The acceptance criteria determine whether one change could cover both.';
  const title = 'Does ' + otherTitle + ' cover the same task?';
  return question(id, title, reason, facts, note);
}

function task(text) {
  return text.replace(/^to /i, '').replace(/[.!?]$/, '').replace(/^[A-Z](?=[a-z])/, first => first.toLowerCase());
}

function decisionQuestion(finding, fields, story, sources, pages) {
  const page = pages.find(p => p.citation.url === finding.source.url);
  const duplicates = new Set();
  const record = namedFields(page?.text ?? '', duplicates);
  const decision = !duplicates.has('decision') && excerpt(record.decision);
  const earliest = finding.earliest && date(finding.earliest);
  const proposed = fields['proposed date'];
  const subject = excerpt(fields.scope, 80) || story.label;
  const source = page?.citation;
  const via = sources.get(page?.via?.url);
  const current = finding.id === 'decision'
    ? 'This ticket does not establish a single date that can be checked against the page.'
    : proposed ? 'The proposed launch date is ' + date(proposed) + '.' : 'This ticket gives no proposed launch date.';
  const facts = [fact(story, current),
    via && fact(via, 'The related ticket links to the launch decision for ' + quote(subject) + '.'),
    fact(source, earliest
      ? 'The earliest agreed date is ' + earliest + '.' + (decision ? ' The decision says ' + quote(decision) + '.' : '')
      : 'The page does not establish a current launch date for this ticket.')];
  if (finding.id === 'decision') {
    return earliest
      ? question(finding.id, 'When should ' + quote(subject) + ' launch?',
        'Confluence sets ' + earliest + ' as the earliest launch. The proposed date is missing or unclear.', facts)
      : question(finding.id, 'Which launch decision applies to ' + quote(subject) + '?',
        'The linked page and the ticket do not establish one current launch date.', facts);
  }
  const days = (Date.parse(finding.earliest) - Date.parse(proposed)) / 86400000;
  if (days > 0) return question(finding.id, 'Is the ' + date(proposed) + ' launch intentional?',
    'That is ' + days + (days === 1 ? ' day' : ' days') + ' before the earliest date in Confluence, ' + earliest + '.', facts);
  return question(finding.id, 'Are the launch conditions confirmed for ' + date(proposed) + '?',
    'The date fits the plan for ' + quote(subject) + ', but the decision does not confirm the conditions for that date.', facts);
}

function storyQuestion(item, ctx) {
  const { fields, story, subject, planning, sources, pages } = ctx;
  const { id, missing } = item;
  const here = text => fact(story, text);
  const ask = (title, why, ...facts) => question(id, title, why, facts);
  const request = excerpt(fields['user need']) || excerpt(fields.outcome) || story.label;
  const goal = here('The request is ' + quote(request) + '.');
  if (item.earliest || id === 'decision') return decisionQuestion(item, fields, story, sources, pages);
  switch (id) {
    case 'owner-unclear':
      return ask('Which owner decision is current?', subject + ' has more than one recommendation.',
        here('The owner recommendation appears more than once in this ticket.'));
    case 'owner-stop':
      return ask('Does the owner still want to defer ' + subject + '?',
        'The owner recorded a No-go. A change to the schedule alone would leave that decision in place.',
        here('The owner recommendation on this ticket is No-go.'), excerpt(fields.decision) && here('The owner wrote ' + quote(fields.decision) + '.'));
    case 'launch-gap':
      return ask('What supports the ' + date(fields['proposed date']) + ' launch?',
        'No verified decision confirms the timing of ' + subject + ' in the sources available for this review.',
        here('The ticket proposes ' + date(fields['proposed date']) + ' for launch.'));
    case 'pilot': {
      const measure = excerpt(fields.validation);
      const target = excerpt(fields['success threshold']);
      if (measure && missing.includes('Success threshold')) {
        const count = /^Count (.{1,40}) who (.{1,70}?)\.?$/i.exec(measure);
        const title = count ? 'How many ' + count[1] + ' need to ' + count[2] + '?' : 'What result would count as success?';
        return ask(title, 'The pilot has no target for deciding whether to continue with ' + subject + '.',
          here('The pilot plan says ' + quote(measure) + '. It gives no target.'));
      }
      if (target && missing.includes('Validation')) return ask('How will the team measure success?',
        'The target for ' + subject + ' has no matching measurement plan.', here('The target is ' + quote(target) + '.'));
      return ask('How will the team judge the pilot?', 'The pilot for ' + subject + ' has no clear measure and target.',
        goal, here('The ticket leaves part of the validation plan open.'));
    }
    case 'need':
      return ask('What should change for someone using ' + subject + '?',
        'The ticket does not make clear ' + new Intl.ListFormat('en').format(missing.map(key =>
          ({ Audience: 'who is affected', Outcome: 'what should improve', 'User need': 'what someone needs to do' })[key])) + '.', goal);
    case 'validation':
      return ask('What would show that ' + subject + ' works?',
        item.label === 'Acceptance criteria unverified' ? 'The acceptance field could not be read.'
          : 'The ticket leaves the expected behavior open, so two people could test different results.',
        goal, here(item.label === 'Acceptance criteria unverified' ? 'The configured acceptance field was unavailable.' : 'No acceptance example was found in the ticket.'));
    case 'access':
      return ask('Who should have access?',
        'The visibility rule for ' + subject + ' is still open.', goal, here('The ticket leaves visibility undecided.'));
    case 'reuse':
      return ask('Which part of ' + subject + ' is already covered?',
        'The reuse plan could not be matched to a single verified ticket.',
        here(excerpt(fields.reuse) ? 'The recorded plan is ' + quote(fields.reuse) + '.' : 'The reuse entry is incomplete or ambiguous.'));
    case 'bias':
    case 'demand': {
      const facts = [goal];
      const page = pages.find(page => !page.via && page.context);
      if (page && excerpt(page.context.sentence, 185) && excerpt(page.context.heading)) {
        facts.push(fact({ ...page.citation, label: page.context.heading }, 'The guide says ' + quote(page.context.sentence) + '.'));
      }
      for (const key of ['evidence', 'counterevidence', 'alternatives']) {
        const value = excerpt(fields[key], 230);
        if (value) facts.push(here('The ticket lists ' + quote(value) + ' under ' + key + '.'));
      }
      const prior = planning?.history;
      if (prior?.source && !prior.inComparison && excerpt(prior.text)) {
        facts.push(fact(sources.get(prior.source.url) ?? prior.source, 'The earlier record says ' + quote(prior.text) + '.'));
      }
      if (item.rates?.length) {
        const rates = item.rates.map(r => r.setting + ' reported ' + r.failed + ' failures in ' + r.total + ' ' + r.unit + ' (' + r.rate + ').');
        return ask(item.action, rates.join(' '), ...facts);
      }
      if (id === 'demand') {
        const scope = excerpt(fields.scope, 65);
        const label = scope ? quote(scope) : subject;
        const outcome = excerpt(fields.outcome, 90);
        const why = outcome && /^(check|open|save|find|see|reach|use|read|download|return|send|view|book) /i.test(outcome) && !/[.!?]/.test(outcome)
          ? 'The goal is to ' + task(outcome) + '. The ticket gives no count of failed attempts.'
          : 'It’s unclear how many failed attempts ' + label + ' could prevent.';
        const activity = excerpt(fields.scope, 65)?.replace(/^offline /i, '');
        const title = activity && /(?:in|out|ing|tion|ment|access|up|down|sync|transfer|delivery|payment|download)$/i.test(activity) && !/[.!?]/.test(activity)
          ? 'How often does ' + task(activity) + ' fail when ' + item.premise + '?'
          : 'How often do attempts fail when ' + item.premise + '?';
        return ask(title, why, ...facts);
      }
      return ask(item.action, item.feedback ? 'The ticket also reports ' + quote(item.impact) + '.' : item.impact, ...facts);
    }
  }
}

export function panelReview(review, issue, visible, pages) {
  const issues = new Map(visible.map(entry => [issueCitation(entry)?.url, entry]));
  const sources = new Map(visible.map(entry => [issueCitation(entry)?.url, sourceFor(entry)]));
  const story = sourceFor(issue);
  if (!story) return { kind: 'unavailable' };
  const fields = storyInputs(issue);
  const planning = review.graph.planning;
  const ctx = { fields, story, subject: quote(story.label), planning, sources, pages };
  const active = review.findings.filter(item => ['warning', 'critical'].includes(item.severity));
  const questions = [];
  for (const item of [...active, ...(planning?.demand ? [planning.demand] : [])]) {
    if (item.id === 'overlap' || item.id.startsWith('jira-link-')) continue;
    if (item.id === 'need' && documentText(issue.fields.description).trim() &&
        !item.missing.some(name => name.toLowerCase() in fields)) continue;
    if (item.id === 'validation' && !('acceptance criteria' in fields) && !issue.fields.acceptanceUnavailable) continue;
    const entry = storyQuestion(item, ctx);
    if (entry) questions.push(entry);
  }
  const receipts = [];
  for (const row of [...review.observations, ...review.graph.matches]) {
    if (!row.comparison) continue;
    const other = issues.get(row.comparison.items[1].url);
    if (!other) continue;
    const relation = active.find(item => item.id === 'jira-link-' + other.id);
    const reused = row.reused || row.severity === 'positive';
    const entry = comparisonQuestion(row, issue, other, relation, reused);
    if (entry) questions.push(entry);
    if (reused) receipts.push(fact(sourceFor(other), 'The ticket names this work in its reuse plan.'));
  }
  for (const item of review.findings.filter(item => item.id.startsWith('launch-confirmed-'))) {
    receipts.push(fact(item.source, 'The decision records confirmation for ' + date(fields['proposed date']) + '.'));
  }
  const limited = !review.coverageComplete || review.graph.status !== 'complete' || !review.graph.compared;
  return { kind: 'review', story, questions, receipts, limited, noteProblem: review.noteProblem };
}
