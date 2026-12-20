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
  const boundary = !item.boundary?.endsWith('…') && excerpt(item.boundary);
  const passages = [detail, boundary !== detail && boundary].filter(Boolean);
  const text = passages.map(value => '“' + value + '”').join(' ');
  const location = detail && detail === values['acceptance criteria'] ? 'Acceptance criteria' : 'Request';
  return fact({ ...sourceFor(issue), location }, text || 'Only the title was available for comparison.');
}

function comparisonQuestion(row, issue, other, relation, reused) {
  const { items, titleOnly, detail } = row.comparison;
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
  const related = storyInputs(other);
  const shared = outcome && outcome === related.outcome;
  const history = items[1].history;
  if (history && !titleOnly) {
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
  if (titleOnly && detail && excerpt(detail.phrase)) {
    const wording = 'The other description ' + (detail.found ? 'also mentions ' : 'doesn’t use the phrase ') + quote(detail.phrase) + '.';
    return question(id, 'Does ' + otherTitle + ' cover ' + quote(detail.phrase) + '?',
      'This request mentions ' + quote(detail.phrase) + '. ' + wording,
      [fact(current, 'The title and description both mention ' + quote(detail.phrase) + '.'), fact(target, wording), ...facts], note);
  }
  const left = excerpt(fields['user need'], 105);
  const right = excerpt(related['user need'], 105);
  const title = 'Could one change also cover ' + otherTitle + '?';
  const [first, second] = items.map(item => excerpt(item.boundary));
  if (first && second && first !== second && first.length + second.length < 155 &&
      first !== fields.visibility && first !== fields.audience &&
      !first.endsWith('…') && !second.endsWith('…')) {
    const actions = [first, second].map(text => /^(include|show|display|list|save|send|export|record) ([^.!?]+)\.?$/i.exec(text));
    const restrictive = /\b(only|unless|without|except|not|never|instead|exclude|excludes|excluding|no|mustn’t|mustn't)\b/i;
    if (restrictive.test(first) || restrictive.test(second)) {
      const [limit, requirement] = restrictive.test(first) ? [first, second] : [second, first];
      const why = 'One ticket says ' + quote(limit) + '. That limit could exclude what the other asks for, ' + quote(requirement) + '.';
      return question(id, 'Can one change meet both requirements for ' + otherTitle + '?', why, facts, note);
    }
    const combine = actions[0] && actions[1] && actions[0][1].toLowerCase() === actions[1][1].toLowerCase()
      && !/\b(if|when)\b/i.test(first + ' ' + second);
    const why = combine
      ? 'To cover both requests, one change would need to ' + task(first) + ' as well as ' + actions[1][2] + '.'
      : 'This ticket says ' + quote(first) + '. The other says ' + quote(second) + '.';
    return question(id, title, why, facts, note);
  }
  if (left && right && left !== right && /^to /i.test(left) && /^to /i.test(right)) {
    return question(id, title, 'This ticket asks to ' + task(left) + '. The other asks to ' + task(right) + '.', facts, note);
  }
  if (shared) {
    const goal = 'Both tickets name the same goal, ' + quote(outcome) + '.';
    facts[0].text = 'The stated goal is ' + quote(outcome) + '. ' + facts[0].text;
    facts[1].text = 'The same goal appears here. ' + facts[1].text;
    return question(id, title, goal, facts, note);
  }
  const reason = left && right
    ? 'This ticket says ' + quote(left) + '. The other says ' + quote(right) + '.'
    : titleOnly ? 'The title resembles ' + quote(current.label) + '. Similar wording alone can’t establish a duplicate.'
      : 'The available detail is too limited to tell whether ' + quote(left || current.label) + ' is already covered.';
  return question(id, title, reason, facts, note);
}

function task(text) {
  return text.replace(/^to /i, '').replace(/[.!?]$/, '').replace(/^[A-Z](?=[a-z])/, first => first.toLowerCase());
}

function decisionQuestion(finding, fields, story, sources, pages) {
  const page = pages.find(p => p.citation.url === finding.source.url);
  const duplicates = new Set();
  const passages = Object.create(null);
  const record = namedFields(page?.text ?? '', duplicates, passages);
  const decision = !duplicates.has('decision') && excerpt(record.decision);
  const earliest = finding.earliest && date(finding.earliest);
  const proposed = fields['proposed date'];
  const subject = excerpt(fields.scope, 80) || story.label;
  const condition = decision && earliest ? ' The decision says ' + quote(decision) + '.' : '';
  const source = page?.citation;
  const section = excerpt(page?.sections?.decision) || excerpt(page?.sections?.['not before']);
  const location = [section, page?.version && 'v' + page.version].filter(Boolean).join(' · ');
  const quotes = [excerpt(passages['not before']), decision && excerpt(passages.decision, 210)]
    .filter(Boolean).map(line => '“' + line + '”').join(' · ');
  const id = 'decision-' + finding.source.url;
  const via = sources.get(page?.via?.url);
  const current = finding.id === 'decision' && earliest
    ? 'The ticket has no clear proposed launch date.'
    : finding.id === 'decision' ? 'The ticket and this page could not be matched to one current launch decision.'
      : 'The proposed launch date is ' + date(proposed) + '.';
  const facts = [fact(story, current),
    via && fact(via, 'The related ticket links to the launch decision for ' + quote(subject) + '.'),
    fact({ ...source, location }, earliest
      ? quotes || 'The earliest agreed date is ' + earliest + '.'
      : 'The page does not establish a current launch date for this ticket.')];
  if (finding.id === 'decision') {
    return earliest
      ? question(id, 'When should ' + quote(subject) + ' launch?',
        'The ticket has no clear launch date. Confluence sets ' + earliest + ' as the earliest date.' + condition, facts)
      : question(id, 'Which launch decision applies to ' + quote(subject) + '?',
        'The linked page and the ticket do not establish one current launch date.', facts);
  }
  const days = (Date.parse(finding.earliest) - Date.parse(proposed)) / 86400000;
  if (days > 0) return question(id, 'Is the ' + date(proposed) + ' launch for ' + quote(subject) + ' intentional?',
    'That’s ' + days + (days === 1 ? ' day' : ' days') + ' before the earliest launch in Confluence, ' + earliest + '.' + condition, facts);
  return question(id, 'Are the launch conditions confirmed for ' + quote(subject) + ' on ' + date(proposed) + '?',
    'The date fits the plan. The page has no matching confirmation for that date.' + condition, facts);
}

function storyQuestion(item, ctx) {
  const { fields, story, subject, planning, sources, pages } = ctx;
  const { id, missing } = item;
  const here = text => fact(story, text);
  const ask = (title, why, ...facts) => question(id, title, why, facts);
  const request = excerpt(fields['user need']) || excerpt(fields.outcome) || story.label;
  const goal = here('The request is ' + quote(request) + '.');
  const outcome = excerpt(fields.outcome);
  const focus = quote(outcome || request);
  if (item.earliest || id === 'decision') return decisionQuestion(item, fields, story, sources, pages);
  switch (id) {
    case 'owner-unclear':
      return ask('Which owner decision is current?', subject + ' has more than one recommendation.',
        here('The owner recommendation appears more than once in this ticket.'));
    case 'owner-stop':
      return ask('Does the owner still want to defer ' + subject + '?',
        fields['proposed date'] ? 'The owner recorded a No-go. Changing the date alone leaves that decision in place.'
          : 'The owner recorded a No-go. The ticket still carries that recommendation.',
        here('The owner recommendation on this ticket is No-go.'), item.source && excerpt(fields.decision) && here('The owner wrote ' + quote(fields.decision) + '.'));
    case 'launch-gap':
      return ask('What supports the ' + date(fields['proposed date']) + ' launch?',
        'No verified decision confirms the timing of ' + subject + ' in the sources available for this review.',
        here('The ticket proposes ' + date(fields['proposed date']) + ' for launch.'));
    case 'pilot': {
      const measure = excerpt(fields.validation);
      const target = excerpt(fields['success threshold']);
      if (measure && missing.includes('Success threshold')) {
        const count = /^Count (.{1,40}) who (.{1,70}?)\.?$/i.exec(measure);
        const title = count ? 'How many ' + count[1] + ' need to ' + count[2] + '?'
          : /\b(faster|quicker) than\b/i.test(measure) ? 'How much time would the pilot need to save?'
            : 'What result would justify continuing the pilot for ' + subject + '?';
        const why = count ? 'The plan counts successes but gives no minimum for continuing the pilot.'
          : 'The plan says ' + quote(measure) + '. It gives no target for deciding whether to continue.';
        return ask(title, why,
          here('The pilot plan says ' + quote(measure) + '. It gives no target.'));
      }
      if (target && missing.includes('Validation')) return ask('How will the team measure success?',
        'The target for ' + subject + ' has no matching measurement plan.', here('The target is ' + quote(target) + '.'));
      return ask('How will the team judge the pilot?', 'The pilot for ' + subject + ' has no clear measure and target.',
        goal, here('The ticket leaves part of the validation plan open.'));
    }
    case 'need': {
      const gaps = missing.map(key =>
        ({ Audience: 'who is affected', Outcome: 'what should improve', 'User need': 'what someone needs to do' })[key]);
      const title = gaps.length === 1 ? ({ Audience: 'Who needs this change?', Outcome: 'What should improve for the people using it?',
        'User need': 'What task are people trying to finish?' })[missing[0]] : 'Who needs this change and why?';
      return ask(title, 'The request for ' + quote(request) + ' leaves open ' + new Intl.ListFormat('en').format(gaps) + '.',
        goal, here('The ticket leaves ' + new Intl.ListFormat('en').format(missing) + ' unresolved.'));
    }
    case 'validation':
      if (item.label === 'Acceptance criteria unverified') return ask('How will the team check ' + subject + '?',
        'The acceptance field was unavailable, so the expected result for ' + focus + ' is unverified.', goal);
      return ask('What result would show that ' + subject + ' works?',
        'The goal is ' + focus + '. The ticket gives no example of a successful attempt.',
        outcome ? here('The stated outcome is ' + focus + '.') : goal,
        here('The acceptance criteria are still open.'));
    case 'access':
      return ask('Who should have access?',
        'The ticket leaves open who can see or change the information in ' + subject + '.', goal, here('The ticket leaves visibility undecided.'));
    case 'reuse':
      return ask('Which part of ' + subject + ' is already covered?',
        'The reuse plan could not be matched to a single verified ticket.',
        here(excerpt(fields.reuse) ? 'The recorded plan is ' + quote(fields.reuse) + '.' : 'The reuse entry is incomplete or ambiguous.'));
    case 'bias':
    case 'demand': {
      const facts = [goal];
      const page = pages.find(page => !page.via && page.context);
      const context = page?.context;
      const linked = context && excerpt(context.sentence, 185) && excerpt(context.heading) && excerpt(context.text, 185);
      if (linked) {
        facts[0] = here('The Story says ' + quote(context.text) + '.');
        facts.push(fact({ url: context.url, label: context.heading, location: 'Guide' }, '“' + context.sentence + '”'));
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
        const activity = scope?.replace(/^offline /i, '');
        const named = activity && /(?:-in|-out|ing|tion|ment|access|sync|transfer|delivery|payment|download)$/i.test(activity) && !/[.!?]/.test(activity);
        const title = 'When ' + item.premise + ', how many ' + (named ? task(activity) + ' ' : '') + 'attempts fail out of the total?';
        const why = linked
          ? 'The Story says ' + quote(context.text) + '. That doesn’t establish how often attempts fail when ' + item.premise + '.'
          : 'For ' + quote(request) + ', the ticket gives no failure rate across all attempts.';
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
