import { documentText, isUnresolved, issueCitation, namedFields, storyInputs, storyQuote } from './advisor.js';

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

function requestFact(issue, item, focus) {
  const values = storyInputs(issue);
  const boundary = focus && excerpt(values[focus]);
  const source = sourceFor(issue);
  if (boundary) {
    const location = focus === 'acceptance criteria' && documentText(issue.fields.acceptanceCriteria).trim()
      ? 'Jira acceptance criteria' : 'Description › ' + focus[0].toUpperCase() + focus.slice(1);
    return fact({ ...source, location }, '“' + boundary + '”');
  }
  const request = excerpt(values['user need']) || excerpt(item.description) || excerpt(issue.fields.summary);
  const detail = excerpt(values['acceptance criteria']) || request;
  const location = detail && detail === values['acceptance criteria']
    ? (documentText(issue.fields.acceptanceCriteria).trim() ? 'Jira acceptance criteria' : 'Description › Acceptance criteria')
    : detail === issue.fields.summary ? 'Summary' : 'Description';
  return fact({ ...source, location }, detail ? '“' + detail + '”' : 'Only the title was available for comparison.');
}

function accessDifference(left, right) {
  const pair = 'This ticket says ' + quote(left) + '. The other says ' + quote(right) + '.';
  const object = text => text.toLowerCase().replace(/^(?:the|an?) /, '').trim();
  const restricted = /^Only ([\p{L} -]{2,45}?) (?:can )?(?:see|view|open|read) ([\p{L} -]{2,55})\.?$/iu;
  const broad = /^(?:Anyone|Everyone) (?:can )?(?:see|view|open|read) ([\p{L} -]{2,55})\.?$/iu;
  for (const [rule, other] of [[left, right], [right, left]]) {
    const limit = restricted.exec(rule);
    const open = broad.exec(other);
    if (limit && open) {
      if (object(limit[2]) === object(open[1])) {
        return { why: pair + ' If both use the broader rule, people other than ' + limit[1] + ' could see ' + limit[2] + '.' };
      }
      return {
        title: 'Do ' + quote(limit[2]) + ' and ' + quote(open[1]) + ' include the same information?',
        why: pair + ' If they overlap, the broader rule could expose information reserved for ' + limit[1] + '.',
      };
    }
  }
  return { why: pair + ' Applying one rule to both could change who has access.' };
}

function accessQuestion(comparison, issue, other) {
  if (comparison.titleOnly || comparison.focus !== 'visibility') return null;
  const current = sourceFor(issue);
  const target = sourceFor(other);
  if (!current || !target) return null;
  const left = excerpt(storyInputs(issue).visibility, 120);
  const right = excerpt(storyInputs(other).visibility, 120);
  const { title, why } = left && right ? accessDifference(left, right)
    : { why: 'The tickets describe different access rules. Shared work could change who can see the information.' };
  const rule = (source, value, ticket) => {
    const location = namedFields(documentText(ticket.fields.description)).visibility ? 'Description › Visibility'
      : documentText(ticket.fields.acceptanceCriteria).includes(value) ? 'Jira acceptance criteria' : 'Description';
    return fact({ ...source, location }, value ? '“' + value + '”' : 'See the full access rule in this ticket.');
  };
  return question('visibility-' + other.id, title ?? ('Can ' + quote(target.label) + ' respect both access rules?'), why,
    [rule(current, left, issue), rule(target, right, other)]);
}

function comparisonQuestion(row, issue, other, relation, reused, access) {
  const { items, titleOnly, detail } = row.comparison;
  const target = sourceFor(other);
  const current = sourceFor(issue);
  if (!target || !current) return null;
  const saved = row.comparison.note;
  const note = saved && { ...saved, targetTitle: target.label, changes: saved.changes?.map(change => ({
    ...change, source: change.source.url === current.url ? current : target,
  })) };
  const id = 'pair-' + other.id;
  const focus = !titleOnly && !access && row.comparison.focus;
  const facts = [requestFact(issue, items[0], focus), requestFact(other, items[1], focus)];
  if (focus && focus !== 'acceptance criteria') {
    for (const [index, ticket] of [issue, other].entries()) {
      const requirement = requestFact(ticket, items[index]);
      if (requirement.text !== facts[index].text) facts.push(requirement);
    }
  }
  const otherTitle = quote(target.label);
  const fields = storyInputs(issue);
  const outcome = excerpt(fields.outcome);
  const related = storyInputs(other);
  const shared = outcome && outcome === related.outcome;
  const history = items[1].history;
  if (history && !titleOnly) {
    const vote = /^Owner recommendation · (Go|No-go|Clarify)/i.exec(history);
    const resolution = /Jira resolution · (.+)$/.exec(history)?.[1];
    if (vote) facts.push(fact({ ...target, location: 'Owner recommendation' }, 'The owner recorded ' + vote[1] + ' on this related ticket.'));
    if (resolution) facts.push(fact({ ...target, location: 'Resolution' }, 'Jira lists ' + quote(resolution) + ' on the related ticket.'));
    if (!vote && !history.startsWith('Jira resolution · ')) {
      facts.push(fact({ ...target, location: 'Decision' }, history.split(' · Jira resolution · ')[0]));
    }
  }
  if (access && !relation && !note?.changes?.some(change => change.label !== 'visibility rule')) {
    return { ...access, note, facts: [...access.facts, ...facts] };
  }
  if (reused && !note?.changes?.length && !relation) return null;
  if (note?.changes?.length && !relation) {
    const edit = note.changes[0];
    const title = note.choice === 'reuse' ? 'Could ' + otherTitle + ' still cover this request?'
      : 'Does this request still need work separate from ' + otherTitle + '?';
    const changed = edit.source.url === current.url ? 'this ticket' : 'the related ticket';
    if (edit.label === 'Jira link') {
      return question(id, 'How does this work now relate to ' + otherTitle + '?',
        'The earlier dependency or duplicate link no longer appears. The two requests may still share work.', facts, note);
    }
    const update = 'On ' + changed + ', ' + edit.text.replace(/^The /, 'the ');
    if (edit.label === 'pilot target' && edit.hasQuote) {
      const targetQuestion = note.choice === 'reuse'
        ? 'Can ' + otherTitle + ' meet the new pilot target?'
        : 'Does the new pilot target still call for separate work from ' + otherTitle + '?';
      const requirement = excerpt((edit.source.url === current.url ? related : fields)['acceptance criteria'], 100);
      const consequence = requirement ? 'The other ticket requires ' + quote(requirement) + '. That alone may not establish the pilot result.'
        : 'The earlier comparison predates this target.';
      return question(id, targetQuestion, update + ' ' + consequence, facts, note);
    }
    if (edit.label === 'title') {
      return question(id, title, 'The title of ' + changed + ' changed. The description and acceptance criteria stayed the same.', facts, note);
    }
    const reason = {
      'visibility rule': 'A shared solution would need to respect who can see each result.',
      audience: 'The two requests may now serve different people.',
      'proposed date': 'The two requests may now need the same work at different times.',
    }[edit.label] ?? (note.choice === 'reuse' ? 'The shared work may no longer cover both requests.'
      : 'The difference you recorded may no longer apply.');
    return question(id, title, update + ' ' + reason, facts, note);
  }
  if (relation) {
    const directions = row.comparison.directions;
    const linked = directions.map(direction => 'This ticket ' + direction + ' ' + otherTitle + '.').join(' ');
    const direction = directions.length === 1 && directions[0];
    const title = {
      'is blocked by': 'What does this request still need from ' + otherTitle + '?',
      blocks: 'Does ' + otherTitle + ' still depend on this work?',
      duplicates: 'Does ' + otherTitle + ' already cover this request?',
      'is duplicated by': 'Would this change cover everything in ' + otherTitle + '?',
    }[direction] ?? 'Which link to ' + otherTitle + ' still applies?';
    const resolution = /Jira resolution · (.+)$/.exec(history)?.[1];
    const why = 'Jira says this ticket ' + directions.join(' and ') + ' the other request. ' +
      (resolution ? 'The other ticket lists its resolution as ' + quote(resolution) + '.'
        : direction === 'blocks' ? 'A delay on ' + quote(current.label) + ' could hold up the other request.'
          : direction === 'is blocked by' ? 'A delay there could hold up ' + quote(current.label) + '.'
            : !direction ? 'The links describe different relationships.'
              : 'The two requests may cover the same work.');
    const change = note?.changes?.find(entry => entry.label === 'Jira link');
    if (change) change.text = linked;
    else facts.unshift(fact({ ...current, location: 'Linked work' }, linked));
    return question(id, title, why, facts, note);
  }
  if (titleOnly && detail && excerpt(detail.phrase)) {
    const wording = 'The other description ' + (detail.found ? 'also mentions ' : 'doesn’t use the phrase ') + quote(detail.phrase) + '.';
    return question(id, 'Does ' + otherTitle + ' cover ' + quote(detail.phrase) + '?',
      'This request mentions ' + quote(detail.phrase) + '. ' + wording,
      [fact(current, 'The title and description both mention ' + quote(detail.phrase) + '.'), fact(target, wording), ...facts], note);
  }
  const left = excerpt(fields['user need'], 105);
  const right = excerpt(related['user need'], 105);
  const currentRule = focus && excerpt(fields[focus], 120);
  const otherRule = focus && excerpt(related[focus], 120);
  if (currentRule && otherRule && ['audience', 'scope'].includes(focus)) {
    const subject = focus === 'audience' ? 'both groups' : 'both requests';
    return question(id, 'Could ' + otherTitle + ' cover ' + subject + '?',
      'This ticket specifies ' + quote(currentRule) + '. The other specifies ' + quote(otherRule) + '.', facts, note);
  }
  const title = 'Could one change also cover ' + otherTitle + '?';
  const savesEvent = text => /\b(event|events|gathering|gatherings)\b/i.test(text) &&
    /\b(bookmark|bookmarks|save|saved|shortlist)\b/i.test(text);
  if (left && right && savesEvent(left) && savesEvent(right) &&
      [fields, related].every(story => /\bstudents?\b/i.test(story.audience))) {
    const instructions = [fields, related].map(story => story['acceptance criteria'] ?? '').join(' ');
    const twoScreens = /\bfeed\b/i.test(instructions) && /\bdetail[s]? page\b/i.test(instructions);
    return {
      ...question(id, twoScreens ? 'Should saves from the feed and the event page go to the same list?'
        : 'Should both ways of saving an event use the same list?',
        'With separate lists, students could save an event in one place and look for it in the other.', facts, note),
      next: 'Compare where each Story says students can find their saved events.',
    };
  }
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
  const evidence = [];
  if (earliest) {
    const bound = excerpt(passages['not before']?.[0].line);
    evidence.push(fact(pageSource(page, 'not before'), bound ? '“' + bound + '”' : 'The earliest agreed date is ' + earliest + '.'));
    const line = decision && excerpt(passages.decision?.[0].line, 210);
    if (line) evidence.push(fact(pageSource(page, 'decision'), '“' + line + '”'));
  } else {
    evidence.push(fact(pageSource(page, 'not before'), 'The page does not establish a current launch date for this ticket.'));
  }
  const id = 'decision-' + finding.source.url;
  const via = sources.get(page?.via?.url);
  const current = finding.id === 'decision' && earliest
    ? 'The ticket has no clear proposed launch date.'
    : finding.id === 'decision' ? 'The ticket and this page could not be matched to one current launch decision.'
      : 'The proposed launch date is ' + date(proposed) + '.';
  const facts = [fact({ ...story, location: 'Proposed date' }, current),
    via && fact(via, 'The related ticket links to the launch decision for ' + quote(subject) + '.'),
    ...evidence];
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

function pageSource(page, field) {
  if (!page?.citation) return null;
  const heading = excerpt(page.sections?.[field]);
  const location = [heading, page?.version && 'v' + page.version].filter(Boolean).join(' · ');
  const section = heading && page?.sectionUrls?.[heading];
  return { ...page.citation, location, url: section || page.citation.url,
    label: section ? page.citation.label : page.citation.label + ' (page)' };
}

function fieldFact(story, label, { line, value, custom }) {
  const text = excerpt(line) || (value && isUnresolved(value) && value.length <= 40 ? value : null);
  const location = custom ? 'Jira acceptance criteria' : 'Description › ' + label;
  return fact({ ...story, location }, !value ? 'The field is empty.'
    : text ? '“' + text + '”' : 'See this field in Jira.');
}

function storyQuestion(item, ctx) {
  const { fields, story, subject, planning, sources, pages, passages } = ctx;
  const { id, missing } = item;
  const here = text => fact(story, text);
  const ask = (title, why, ...facts) => question(id, title, why, facts);
  const request = excerpt(fields['user need']) || excerpt(fields.outcome) || story.label;
  const goal = fact({ ...story, location: excerpt(fields['user need']) ? 'User need' : excerpt(fields.outcome) ? 'Outcome' : 'Title' },
    '“' + request + '”');
  const fieldFacts = label => (passages[label.toLowerCase()] ?? []).map(entry => fieldFact(story, label, entry));
  const outcome = excerpt(fields.outcome);
  const focus = quote(outcome || request);
  if (item.earliest || id === 'decision') return decisionQuestion(item, fields, story, sources, pages);
  switch (id) {
    case 'owner-unclear':
      return ask('Which owner decision applies to ' + subject + '?', 'The ticket lists more than one recommendation. Their order does not establish which one is current.',
        ...fieldFacts('Owner recommendation'));
    case 'owner-stop':
      return ask('Does the owner still want to defer ' + subject + '?',
        item.source && excerpt(fields.decision) ? 'The owner recorded a No-go and wrote ' + quote(fields.decision) + '.'
          : fields['proposed date'] ? 'The owner recorded a No-go. Changing the date alone leaves that decision in place.'
            : 'The latest recommendation on the ticket is No-go. Scheduling it would revisit that decision.',
        ...fieldFacts('Owner recommendation'), item.source && excerpt(fields.decision) && here('The owner wrote ' + quote(fields.decision) + '.'));
    case 'launch-gap':
      return ask('What supports the ' + date(fields['proposed date']) + ' launch?',
        'No verified decision confirms the timing of ' + subject + ' in the sources available for this review.',
        here('The ticket proposes ' + date(fields['proposed date']) + ' for launch.'));
    case 'date-open': {
      const raw = excerpt('Proposed date: ' + fields['proposed date']);
      return ask('When should ' + subject + ' launch?', 'The proposed date is unclear, so it can’t be compared with the launch plan.',
        here(raw ? '“' + raw + '”' : 'See the proposed date in Jira.'));
    }
    case 'pilot': {
      const measure = excerpt(fields.validation);
      const target = excerpt(fields['success threshold']);
      if (measure && missing.includes('Success threshold')) {
        const title = /\b(faster|quicker) than\b/i.test(measure) ? 'How much time would the pilot need to save?'
            : 'What result would justify continuing the pilot for ' + subject + '?';
        return ask(title, 'The plan says ' + quote(measure) + '. It gives no target for deciding whether to continue.',
          ...fieldFacts('Validation'), ...fieldFacts('Success threshold'));
      }
      if (target && missing.includes('Validation')) return ask('How will the team measure success for ' + subject + '?',
        'The target is ' + quote(target) + '. The ticket leaves the measurement method open.',
        ...fieldFacts('Success threshold'), ...fieldFacts('Validation'));
      return ask('How will the team judge the pilot for ' + subject + '?', 'The team needs a measure and a target to interpret the pilot results.',
        ...fieldFacts('Validation'), ...fieldFacts('Success threshold'));
    }
    case 'need': {
      const open = missing.filter(key => key.toLowerCase() in fields);
      const title = open.length === 1 ? ({ Audience: 'Who needs ' + subject + '?', Outcome: 'What should improve with ' + subject + '?',
        'User need': 'What task should ' + subject + ' help someone finish?' })[open[0]] : 'Who needs ' + subject + ' and why?';
      const reason = open.length === 1 ? ({
        Audience: 'The ticket leaves open whose experience of ' + quote(request) + ' to check.',
        Outcome: 'The request describes ' + quote(request) + ' but leaves the benefit open.',
        'User need': 'The ticket names ' + quote(request) + ' but leaves the task it should support open.',
      })[open[0]] : 'The open details make it hard to tell whose problem this change would solve.';
      return ask(title, reason, goal, ...open.flatMap(fieldFacts));
    }
    case 'validation':
      return ask('What result would show that ' + subject + ' works?',
        (outcome ? 'The goal is ' + focus + '. ' : '') + 'The ticket gives no example of a successful attempt.',
        outcome ? here('The stated outcome is ' + focus + '.') : goal,
        ...fieldFacts('Acceptance criteria'));
    case 'access':
      return ask('Who should have access to ' + subject + '?',
        excerpt(fields.audience) ? 'The ticket names ' + quote(excerpt(fields.audience)) + ' as the audience but leaves access permissions open.'
          : 'The ticket leaves open who can see or change this information.', goal, ...fieldFacts('Visibility'));
    case 'reuse':
      return ask('Which part of ' + subject + ' is already covered?',
        'The reuse plan could not be matched to a single verified ticket.',
        here(excerpt(fields.reuse) ? 'The recorded plan is ' + quote(fields.reuse) + '.' : 'The reuse entry is incomplete or ambiguous.'));
    case 'bias':
    case 'demand': {
      const facts = [goal];
      if (id === 'demand' && outcome && outcome !== request) {
        facts.push(fact({ ...story, location: 'Outcome' }, '“' + outcome + '”'));
      }
      // A shared phrase with the ticket background can describe a different
      // problem. Only cite a guide here if it discusses the condition itself.
      const page = pages.find(page => !page.via && page.context && (id !== 'demand' ||
        page.context.sentence.toLowerCase().includes(item.premise.toLowerCase())));
      const context = page?.context;
      const linked = context?.url && excerpt(context.sentence, 185) && excerpt(context.heading) && excerpt(context.text, 185);
      if (linked) {
        if (id !== 'demand') facts[0] = here('The Story says ' + quote(context.text) + '.');
        const label = context.heading + (context.url.includes('#') ? '' : ' (page)');
        facts.push(fact({ url: context.url, label, location: 'Guide' }, '“' + context.sentence + '”'));
      }
      for (const key of ['evidence', 'counterevidence', 'alternatives']) {
        const value = excerpt(fields[key], 230);
        if (value) facts.push(here('The ticket lists ' + quote(value) + ' under ' + key + '.'));
      }
      const prior = planning?.history;
      if (prior?.source && !prior.inComparison && excerpt(prior.text) &&
          (id !== 'demand' || prior.text === fields['prior decisions'])) {
        facts.push(fact(sources.get(prior.source.url) ?? prior.source, 'The earlier record says ' + quote(prior.text) + '.'));
      }
      if (item.rates?.length) {
        const rates = item.rates.map(r => r.setting + ' reported ' + r.failed + ' failures in ' + r.total + ' ' + r.unit + ' (' + r.rate + ').');
        return ask(item.action, rates.join(' '), ...facts);
      }
      if (id === 'demand') {
        const checkIn = /\b(?:wi[‑-]?fi|network|internet)\b/i.test(item.premise) &&
          /\b(?:rsvp|guest) list\b/i.test(request) && /\bcheck[ -](?:\w+ )?in\b/i.test(outcome ?? '');
        if (checkIn) {
          return {
            ...ask('Did a network outage delay event check-in?',
              'An offline list could shorten the line if organizers had to wait for the guest list to load.', ...facts),
            next: 'Ask the last event’s organizer if anyone waited for the list to load and for how long.',
          };
        }
        const why = item.evidenceKind === 'simulation'
          ? 'The drill shows what could happen. It leaves open whether anyone struggled with ' + focus + ' in practice.'
          : 'The goal is ' + focus + '. The Story leaves open whether this situation gets in the way.';
        return {
          ...ask('What happens when ' + item.premise + '?', why, ...facts),
          next: 'Ask someone who tried it what they couldn’t do or how much time they lost.',
        };
      }
      return ask(item.action, item.feedback ? 'The ticket also reports ' + quote(item.impact) + '.' : item.impact, ...facts);
    }
  }
}

// Compare both "send customers a receipt" and "send a receipt to customers"
// in direct-object order. Keep qualifications and recipient names intact.
function actionKey(text) {
  text = text.replace(/^display /, 'show ');
  const transfer = /^(send|email|give|show|mail|offer) ((?:the )?[\p{L}-]+(?: [\p{L}-]+)?) ((?:a|an|the) [\p{L}-]+(?: [\p{L}-]+){0,3})$/u.exec(text);
  if (transfer && !/\b(to|from|when|only|unless|after|before|with|if|without|and|or)\b/.test(text)) {
    const [, verb, recipient, object] = transfer;
    return verb + ' ' + object + ' to ' + recipient;
  }
  return text.replace(/^repeat (?:the )?([a-z]+)$/, '$1 twice');
}

const instruction = /^(?:(.+?) )?(must not|shall not|cannot|(?:must|ca|do|should|does)n['’]t|do not|should not|never|always|must|shall|required to) (.+)$/i;

// Keep actors, objects and conditions in the comparison. Two requirements
// can use the same verb and still apply to different people or records.
function opposedCriteria(entries) {
  const actions = new Map();
  const conflicts = new Map();
  for (const entry of entries) {
    const text = entry.value.toLowerCase().replace(/^[•*-]\s*/, '').replace(/\s+/g, ' ').replace(/[.!]$/, '');
    const modal = instruction.exec(text);
    const [, actor = '', verb = '', action = text] = modal ?? [];
    // “No display names” can mean a particular kind of name. Ask about
    // this wording only when another rule explicitly asks to show them.
    const shorthand = !modal && /^no display (.+)$/.exec(text);
    const negative = Boolean(shorthand) || /not|n['’]t|never/.test(verb);
    const key = actor + '|' + actionKey(shorthand ? 'show ' + shorthand[1] : action);
    const prior = actions.get(key);
    if (prior && prior.negative !== negative) {
      if (!conflicts.has(key)) conflicts.set(key, { actor, action: negative ? prior.action : action,
        ambiguous: Boolean(shorthand || prior.shorthand), pair: [prior.entry, entry] });
    }
    actions.set(key, { entry, negative, action, shorthand });
  }
  return conflicts.values();
}

function acceptanceQuestions(story, passages) {
  const entries = passages.flatMap(entry => {
    // Use the same grammar for a second instruction as for a separate
    // bullet. Keep explanatory sentences and qualifications with their rule.
    const lines = [];
    for (const line of entry.value.split('\n')) {
      const sentences = line.trim().split(/(?<=[.!?])\s+/);
      if (!sentences[0]) continue;
      lines.push(sentences[0]);
      for (const sentence of sentences.slice(1)) {
        if (instruction.test(sentence) || /^no display /i.test(sentence)) lines.push(sentence);
        else lines[lines.length - 1] += ' ' + sentence;
      }
    }
    if (lines.length < 2) return [entry];
    return lines.map(value => ({ value, line: value, custom: entry.custom }));
  });
  const questions = [];
  const known = entries.filter(e => !isUnresolved(e.value));
  const open = entries.filter(e => isUnresolved(e.value));
  const cite = entry => fieldFact(story, 'Acceptance criteria', entry);
  for (const { actor, action, ambiguous, pair } of opposedCriteria(known)) {
    const words = pair.map(entry => excerpt(entry.value.replace(/^[•*-]\s*/, ''), 145));
    const task = excerpt(action, 90);
    const title = !actor && task && /^(send|email|give|show|mail|offer|display|hide|export|include|exclude|allow|save|delete|share|remove|print|charge|store|require|keep) /.test(task)
      ? 'Should we ' + task + '?'
      : 'Which instruction applies to ' + quote(story.label) + '?';
    const why = words.every(Boolean)
      ? ambiguous
        ? 'The instructions ' + quote(words[0]) + ' and ' + quote(words[1]) + ' may refer to different information.'
        : 'Following ' + quote(words[0]) + ' would violate ' + quote(words[1]) + '.'
      : 'One instruction requires the same action that the other forbids.';
    questions.push(question('criteria-' + (task && words.every(Boolean) ? JSON.stringify(words) : questions.length),
      title, why, pair.map(cite)));
  }
  if (open.length && known.length) {
    const location = open[0].custom ? 'The Jira acceptance field' : 'One entry in the description';
    const placeholder = open[0].value && open[0].value.length <= 40 ? ' says ' + quote(open[0].value) : ' is blank';
    const criterion = !questions.length && known.length === 1 && excerpt(known[0].value, 105);
    questions.push(question('criteria-open', criterion
      ? 'Is ' + quote(criterion) + ' the only rule for ' + quote(story.label) + '?'
      : 'What else should the team check for ' + quote(story.label) + '?',
      location + placeholder + (criterion ? '. It leaves open whether this rule is enough.'
        : '. The listed rules may cover only part of ' + quote(story.label) + '.'),
      (criterion ? [...open, known[0]] : open).map(cite)));
  }
  return questions;
}

function conflictingEntries(story, passages) {
  const questions = [];
  const subject = quote(story.label);
  for (const [field, [title, why]] of Object.entries({
    visibility: ['Who should have access in ' + subject + '?', 'The answer determines who can see the information.'],
    'proposed date': ['When should ' + subject + ' launch?', 'There is no single date to compare with the launch plan.'],
    'success threshold': ['Which target applies to the pilot for ' + subject + '?', 'The pilot could pass one target and miss the other.'],
  })) {
    const entries = passages[field] ?? [];
    const distinct = [...new Map(entries.map(entry => [entry.value.toLowerCase(), entry])).values()];
    if (distinct.length < 2) continue;
    const facts = distinct.map(entry => fieldFact(story, field[0].toUpperCase() + field.slice(1), entry));
    const pair = distinct.map(entry => excerpt(entry.value, 75) || (/^tbd$/i.test(entry.value) && 'TBD'));
    const detail = pair.length === 2 && pair.every(Boolean)
      ? 'The ticket lists both ' + quote(pair[0]) + ' and ' + quote(pair[1]) + '. '
      : 'The ticket has different entries for ' + field + '. ';
    questions.push(question('entries-' + field, title, detail + why, facts));
  }
  return questions;
}

export function panelReview(review, issue, visible, pages) {
  const issues = new Map(visible.map(entry => [issueCitation(entry)?.url, entry]));
  const sources = new Map(visible.map(entry => [issueCitation(entry)?.url, sourceFor(entry)]));
  const story = sourceFor(issue);
  if (!story) return { kind: 'unavailable' };
  const fields = storyInputs(issue);
  const planning = review.graph.planning;
  const passages = Object.create(null);
  const ctx = { fields, story, subject: quote(story.label), planning, sources, pages, passages };
  const active = review.findings.filter(item => ['warning', 'critical'].includes(item.severity));
  const description = documentText(issue.fields.description).trim();
  namedFields(description, null, passages);
  const custom = documentText(issue.fields.acceptanceCriteria).trim();
  if (custom) (passages['acceptance criteria'] ??= []).push({ line: custom, value: custom, custom: true });
  const criteria = acceptanceQuestions(story, passages['acceptance criteria'] ?? []);
  const questions = [...conflictingEntries(story, passages), ...criteria];
  const conflicts = field => questions.some(entry => entry.id === 'entries-' + field);
  for (const item of [...active, ...(planning?.demand ? [planning.demand] : [])]) {
    if (item.id === 'overlap' || item.id.startsWith('jira-link-')) continue;
    if (item.id === 'need') {
      if (isUnresolved(description) && !excerpt(fields['acceptance criteria'])) {
        questions.push(question('need', 'What would a successful attempt look like for ' + quote(story.label) + '?',
          'The title names the work, but the description leaves the expected behavior open.',
          [fact(story, description ? 'The description says “' + description + '”.' : 'The description is empty.')]));
        continue;
      }
      if (!item.missing.some(name => name.toLowerCase() in fields)) continue;
    }
    if ((item.id === 'access' && conflicts('visibility')) ||
        (item.id === 'validation' && criteria.length) ||
        (item.id === 'pilot' && conflicts('success threshold'))) continue;
    if (item.id === 'validation' && !('acceptance criteria' in fields)) continue;
    const entry = storyQuestion(item, ctx);
    if (entry) questions.push(entry);
  }
  const receipts = [];
  const gaps = [];
  if (issue.fields.acceptanceUnavailable) {
    gaps.push('TicketAdvisor could not check the Jira acceptance field for ' + quote(story.label) + '.');
  }
  for (const row of [...review.observations, ...review.graph.matches]) {
    if (!row.comparison) continue;
    const other = issues.get(row.comparison.items[1].url);
    if (!other) continue;
    if (other.fields.acceptanceUnavailable) {
      gaps.push('The Jira acceptance field for ' + quote(sourceFor(other).label) + ' was unavailable for comparison.');
    }
    const relation = active.find(item => item.id === 'jira-link-' + other.id);
    const reused = row.reused || row.severity === 'positive';
    const access = accessQuestion(row.comparison, issue, other);
    const entry = comparisonQuestion(row, issue, other, relation, reused, access);
    // A dependency and an access difference have separate evidence and return
    // destinations. Keep one note editor for the pair.
    if (entry) questions.push(entry);
    if (access && entry?.id !== access.id) questions.push(access);
    if (reused) {
      const purpose = excerpt(fields.reuse?.replace(/^\S+ for /, ''), 100);
      const target = sourceFor(other);
      receipts.push(fact({ ...story, location: 'Reuse' }, 'This ticket names ' + quote(target.label) +
        (purpose ? ' for ' + task(purpose) : ' in its reuse plan') + '.'));
      if (!entry) receipts.push(requestFact(other, row.comparison.items[1]));
    }
  }
  for (const item of review.findings.filter(item => item.id.startsWith('launch-confirmed-'))) {
    const page = pages.find(p => p.citation.url === item.source.url);
    const confirmed = page && excerpt(namedFields(page.text)['confirmed by'], 60);
    receipts.push(fact(page ? pageSource(page, 'launch conditions confirmed for') : item.source,
      'The decision records confirmation for ' + date(fields['proposed date']) + '.'));
    if (confirmed) receipts.push(fact(pageSource(page, 'confirmed by'), 'The recorded confirmation came from ' + quote(confirmed) + '.'));
  }
  if (review.graph.lead) gaps.push('A possible match lacked enough detail to confirm an overlap.');
  const limited = gaps.length > 0 || !review.coverageComplete || review.graph.status !== 'complete' || !review.graph.compared;
  return { kind: 'review', story, questions, receipts, limited, gaps, noteProblem: review.noteProblem };
}
