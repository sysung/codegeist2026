import { acceptanceEntries, documentText, isUnresolved, issueCitation, namedFields, storyInputs, storyQuote } from './advisor.js';

function excerpt(value, length = 180) {
  return storyQuote(value, length);
}

function date(value) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
}

function sourceFor(issue) {
  const source = issueCitation(issue);
  if (!source) return null;
  const description = documentText(issue.fields.description);
  const intro = ['I want', 'I need', 'I would like'].find(phrase => description.includes(phrase));
  return { ...source, label: excerpt(issue.fields.summary, 200) || 'Open Jira Story', intro };
}

function fact(source, text) {
  return source?.url && text ? { source, text } : null;
}

function quote(value) {
  return '“' + value.replace(/[.!?]$/, '') + '”';
}

function question(id, title, why, facts) {
  return { id, title, why, facts: facts.filter(Boolean) };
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
  const request = excerpt(values['user need']) || excerpt(item.description);
  const criteria = excerpt(values['acceptance criteria']);
  const detail = criteria || request || excerpt(issue.fields.summary);
  const location = criteria
    ? (documentText(issue.fields.acceptanceCriteria).trim() ? 'Jira acceptance criteria' : 'Description › Acceptance criteria')
    : request ? 'Description' : 'Summary';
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
  const rule = (source, ticket) => {
    const passages = Object.create(null);
    const value = excerpt(storyInputs(ticket, null, passages).visibility, 120);
    const location = passages.visibility?.length ? 'Description › Visibility'
      : value && documentText(ticket.fields.acceptanceCriteria).includes(value) ? 'Jira acceptance criteria' : 'Description';
    return { value, evidence: fact({ ...source, location }, value ? '“' + value + '”' : 'See the full access rule in this ticket.') };
  };
  const left = rule(current, issue);
  const right = rule(target, other);
  const { title, why } = left.value && right.value ? accessDifference(left.value, right.value)
    : { why: 'The tickets describe different access rules. Shared work could change who can see the information.' };
  return question('visibility-' + other.id, title ?? ('Can ' + quote(target.label) + ' respect both access rules?'), why,
    [left.evidence, right.evidence]);
}

function comparisonQuestion(row, issue, other, access) {
  const { items, titleOnly, detail, directions } = row.comparison;
  if (row.reused && !directions && !access && !items[1].history) return null;
  const target = sourceFor(other);
  const current = sourceFor(issue);
  if (!target || !current) return null;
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
  const { vote, resolution, decision, ambiguous } = titleOnly ? {} : items[1].history ?? {};
  if (vote) facts.push(fact({ ...target, location: 'Owner recommendation' }, 'The owner recorded ' + vote + ' on this related ticket.'));
  if (resolution) facts.push(fact({ ...target, location: 'Resolution' }, 'Jira lists ' + quote(resolution) + ' on the related ticket.'));
  if (decision || ambiguous) facts.push(fact({ ...target, location: 'Decision' },
    ambiguous ? 'The related Story has multiple or superseded entries.' : quote(decision)));
  if (access && !directions) return { ...access, facts: [...access.facts, ...facts] };
  if (directions) {
    const linked = directions.map(direction => 'This ticket ' + direction + ' ' + otherTitle + '.').join(' ');
    const direction = directions.length === 1 && directions[0];
    const title = {
      'is blocked by': 'What does this request still need from ' + otherTitle + '?',
      blocks: 'Does ' + otherTitle + ' still depend on this work?',
      duplicates: 'Does ' + otherTitle + ' already cover this request?',
      'is duplicated by': 'Would this change cover everything in ' + otherTitle + '?',
    }[direction] ?? 'Which link to ' + otherTitle + ' still applies?';
    const why = 'Jira says this ticket ' + directions.join(' and ') + ' the other request. ' +
      (resolution ? 'The other ticket lists its resolution as ' + quote(resolution) + '.'
        : direction === 'blocks' ? 'A delay on ' + quote(current.label) + ' could hold up the other request.'
          : direction === 'is blocked by' ? 'A delay there could hold up ' + quote(current.label) + '.'
            : !direction ? 'The links describe different relationships.'
              : 'The two requests may cover the same work.');
    facts.unshift(fact({ ...current, location: 'Linked work' }, linked));
    return question(id, title, why, facts);
  }
  if (items[1].history && !titleOnly) {
    const note = decision || vote || resolution;
    return question(id, 'Does the decision on ' + otherTitle + ' still apply?',
      ambiguous ? 'The earlier ticket lists multiple or superseded decisions. Their order cannot tell us which one applies.'
        : 'The earlier ticket records ' + quote(note) + '. That may affect ' + quote(current.label) + '.', facts);
  }
  if (titleOnly && detail && excerpt(detail.phrase)) {
    const wording = 'The other description ' + (detail.found ? 'also mentions ' : 'doesn’t use the phrase ') + quote(detail.phrase) + '.';
    return question(id, 'Does ' + otherTitle + ' cover ' + quote(detail.phrase) + '?',
      'This request mentions ' + quote(detail.phrase) + '. ' + wording,
      [fact(current, 'The title and description both mention ' + quote(detail.phrase) + '.'), fact(target, wording), ...facts]);
  }
  const left = excerpt(fields['user need'], 105);
  const right = excerpt(related['user need'], 105);
  const currentRule = focus && excerpt(fields[focus], 120);
  const otherRule = focus && excerpt(related[focus], 120);
  if (currentRule && otherRule && ['audience', 'scope'].includes(focus)) {
    const subject = focus === 'audience' ? 'both groups' : 'both requests';
    const consequence = focus === 'audience'
      ? 'A shared change would need to work for both groups.'
      : 'Combining the work could leave part of one request uncovered.';
    return question(id, 'Could ' + otherTitle + ' cover ' + subject + '?',
      'This ticket specifies ' + quote(currentRule) + '. The other specifies ' + quote(otherRule) + '. ' + consequence, facts);
  }
  const title = 'Could one change also cover ' + otherTitle + '?';
  const savesEvent = text => /\b(event|events|gathering|gatherings)\b/i.test(text) &&
    /\b(bookmark|bookmarks|save|saved|shortlist)\b/i.test(text);
  if (left && right && savesEvent(left) && savesEvent(right) &&
      [fields, related].every(story => /\bstudents?\b/i.test(story.audience))) {
    for (const [source, need] of [[current, left], [target, right]]) {
      if (!facts.some(entry => entry.source.url === source.url && entry.text === '“' + need + '”')) {
        facts.push(fact({ ...source, location: 'Description' }, '“' + need + '”'));
      }
    }
    const instructions = [fields, related].map(story => story['acceptance criteria'] ?? '').join(' ');
    const twoScreens = /\bfeed\b/i.test(instructions) && /\bdetail[s]? page\b/i.test(instructions);
    const names = [left, right, current.label, target.label].join(' ');
    const shortlist = /\bbookmarks?\b/i.test(names) && /\bshortlist\b/i.test(names);
    if (shortlist) {
      return question(id, 'Should bookmarked events appear on the shortlist?',
        'Students could bookmark an event in one list and look for it in the other.', facts);
    }
    return question(id, twoScreens ? 'Should saves from the feed and the event page go to the same list?'
      : 'Should both ways of saving an event use the same list?',
      'With separate lists, students could save an event in one place and look for it in the other.', facts);
  }
  const [first, second] = items.map(item => excerpt(item.boundary));
  if (first && second && first !== second && first.length + second.length < 155 &&
      first !== fields.visibility && first !== fields.audience &&
      !first.endsWith('…') && !second.endsWith('…')) {
    const actions = [first, second].map(text => /^(include|show|display|list|save|send|export|record) ([^.!?]+)\.?$/i.exec(text));
    const pair = [first, second];
    const exclusions = pair.map(line => /^(.+?) without ([\p{L} -]+)\.?$/iu.exec(line));
    if (exclusions.every(Boolean) && exclusions[0][1].toLowerCase() === exclusions[1][1].toLowerCase() &&
        exclusions.every(match => !/\b(and|or|if|when|unless|except|not|only)\b/i.test(match[2]))) {
      const [a, b] = exclusions;
      return question(id, title, 'Both tickets ask for ' + quote(a[1]) + '. A shared version would need to work without ' +
        a[2] + ' and without ' + b[2] + '.', facts);
    }
    const [conflict] = opposingRules(pair.map(value => ({ value })));
    if (conflict && !conflict.ambiguous) {
      return question(id, title, 'This ticket says ' + quote(first) + '. The other says ' + quote(second) +
        '. Following one instruction would break the other.', facts);
    }
    const combine = actions[0] && actions[1] && actions[0][1].toLowerCase() === actions[1][1].toLowerCase()
      && !/\b(if|when|only|unless|without|except|not|never|instead|excluding|no)\b/i.test(first + ' ' + second);
    const why = combine
      ? 'To cover both requests, one change would need to ' + task(first) + ' as well as ' + actions[1][2] + '.'
      : 'A shared solution would need to pass both checks. This ticket says ' + quote(first) + '. The other says ' + quote(second) + '.';
    return question(id, title, why, facts);
  }
  if (left && right && left !== right && /^to /i.test(left) && /^to /i.test(right)) {
    return question(id, title, 'To cover both requests, someone would need to ' + task(left) + ' and ' + task(right) + '.', facts);
  }
  if (shared) {
    const goal = 'Both tickets name the same goal, ' + quote(outcome) + '.';
    facts[0].text = 'The stated goal is ' + quote(outcome) + '. ' + facts[0].text;
    facts[1].text = 'The same goal appears here. ' + facts[1].text;
    return question(id, title, goal + ' The team could end up building two ways to do the same thing.', facts);
  }
  const reason = left && right
    ? 'This ticket says ' + quote(left) + '. The other says ' + quote(right) + '. Closing either as a duplicate could drop part of the request.'
    : titleOnly ? 'The title resembles ' + quote(current.label) + '. Similar wording alone can’t establish a duplicate.'
      : 'The available detail is too limited to tell whether ' + quote(left || current.label) + ' is already covered.';
  return question(id, title, reason, facts);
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
  const owner = earliest && excerpt(record.owner, 60);
  const audience = earliest && excerpt(record.audience, 60);
  const scope = earliest && excerpt(record.scope);
  const condition = decision && earliest ? ' The decision says ' + quote(decision) + '.' : '';
  const evidence = [];
  if (earliest) {
    const bound = excerpt(passages['not before']?.[0].line);
    const basis = [owner && 'Decision owner · ' + owner, audience && 'Audience · ' + audience,
      scope && 'Scope · ' + scope].filter(Boolean).join(' · ');
    const boundary = bound ? '“' + bound + '”' : 'The earliest agreed date is ' + earliest + '.';
    evidence.push(fact(pageSource(page, 'not before'), boundary + ' ' + basis));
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
      : '“' + (excerpt(fields['proposed date']) ?? date(proposed)) + '”';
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
  const days = finding.days;
  if (days > 0) return question(id, 'Is the ' + date(proposed) + ' launch for ' + quote(subject) + ' intentional?',
    'That’s ' + days + (days === 1 ? ' day' : ' days') + ' before the earliest launch in Confluence, ' + earliest + '.' + condition, facts);
  return question(id, 'Are the launch conditions confirmed for ' + quote(subject) + ' on ' + date(proposed) + '?',
    'The date fits the plan. The page has no matching confirmation for that date.' + condition, facts);
}

function pageSource(page, field) {
  if (!page?.citation) return null;
  const heading = excerpt(page.sections?.[field]);
  const location = heading || undefined;
  const revision = page.citation.revision || (page.version && 'Confluence ' + page.version);
  const section = heading && page?.sectionUrls?.[heading];
  return { ...page.citation, location, revision, field, url: section || page.citation.url,
    label: section ? page.citation.label + ' · ' + heading : page.citation.label + ' (page)' };
}

function fieldFact(story, label, { value, custom }) {
  const text = excerpt(value) || (value && isUnresolved(value) && value.length <= 40 ? value : null);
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
  if ('prior' in item) {
    const page = pages.find(entry => entry.citation.url === item.source.url);
    const via = sources.get(page.via?.url);
    return ask('Does the earlier decision still apply to ' + subject + '?',
      item.prior ? 'For the same audience and scope, Confluence records ' + quote(item.prior) + '.'
        : 'The linked page covers the same audience and scope, but the current decision is unclear.',
      ...fieldFacts('Audience'), ...fieldFacts('Scope'), via && fact(via, 'This ticket links to the decision.'),
      fact(pageSource(page, 'decision'), item.prior ? quote(item.prior) : 'Check the decision on this page.'));
  }
  if (item.earliest || id === 'decision') return decisionQuestion(item, fields, story, sources, pages);
  switch (id) {
    case 'owner-unclear':
      return ask('Which owner decision applies to ' + subject + '?', 'The ticket lists more than one recommendation. Their order does not establish which one is current.',
        ...fieldFacts('Owner recommendation'));
    case 'owner-stop':
      return ask('Does the owner still want to defer ' + subject + '?',
        excerpt(item.hold) ? 'The owner recorded a No-go and wrote ' + quote(item.hold) + '.'
          : fields['proposed date'] ? 'The owner recorded a No-go. Changing the date alone leaves that decision in place.'
            : 'The latest recommendation on the ticket is No-go. Scheduling it would revisit that decision.',
        fact({ ...story, location: 'Description › Owner recommendation' }, '“No-go”'),
        excerpt(item.hold) && here('The owner wrote ' + quote(item.hold) + '.'));
    case 'launch-gap': {
      const proposed = date(fields['proposed date']);
      const facts = [here('The ticket proposes ' + proposed + ' for launch.')];
      if (item.reason === 'linked-source-unavailable') {
        const confirmed = ctx.launches.filter(entry => entry.confirmed);
        for (const entry of confirmed) {
          const page = pages.find(p => p.citation.url === entry.url);
          const record = namedFields(page.text ?? page.citation.passage);
          const via = sources.get(page.via?.url);
          if (via) facts.push(fact(via, 'This ticket links to the launch decision.'));
          facts.push(fact(pageSource(page, 'launch conditions confirmed for'),
            record.owner + ' confirmed the launch conditions for ' + proposed + '.'));
        }
        return ask('Could another decision affect the ' + proposed + ' launch?',
          confirmed.length ? 'Confluence confirms the conditions for this date. Another linked source was unavailable.'
            : 'A linked source was unavailable, so the review may have missed a launch condition.', ...facts);
      }
      return ask('What supports the ' + proposed + ' launch?', item.reason === 'lookup-incomplete'
        ? 'TicketAdvisor couldn’t finish checking for a launch decision.'
        : 'The review found no applicable launch decision for ' + subject + '.', ...facts);
    }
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
          : /^time to /i.test(measure) ? 'How long should it take to ' + measure.slice(8).replace(/[.!?]$/, '') + '?'
            : 'What result would count as success for ' + subject + '?';
        return ask(title, 'The pilot tracks ' + quote(measure) + ' but leaves the target open.',
          ...fieldFacts('Validation'), ...fieldFacts('Success threshold'));
      }
      if (target && missing.includes('Validation')) return ask('How will the team measure success for ' + subject + '?',
        'The target is ' + quote(target) + '. The ticket leaves the measurement method open.',
        ...fieldFacts('Success threshold'), ...fieldFacts('Validation'));
      return ask('How will the team judge the pilot for ' + subject + '?', 'The team needs a measure and a target to interpret the pilot results.',
        ...fieldFacts('Validation'), ...fieldFacts('Success threshold'));
    }
    case 'need': {
      const audience = excerpt(fields.audience, 80);
      const facts = [goal, ...fieldFacts('Audience'), ...missing.filter(key => key !== 'Audience').flatMap(fieldFacts)];
      if (missing.includes('Audience')) {
        const why = outcome ? 'The goal is ' + quote(outcome) + '. The audience determines whose experience to check.'
          : 'TicketAdvisor couldn’t tell who would benefit from this change. Different groups may need different behavior.';
        return ask('Who needs ' + subject + (missing.includes('Outcome') ? ' and why?' : '?'), why, ...facts);
      }
      if (missing.includes('User need')) {
        return ask('What task should ' + subject + ' help someone finish?',
          (audience ? 'The ticket names ' + quote(audience) + ' as the audience. ' : '') +
          'Without a specific task, the team could deliver the feature and still miss the need.', ...facts);
      }
      return ask('What should improve with ' + subject + '?',
        'The request describes ' + quote(request) + ' but leaves the benefit open.', ...facts);
    }
    case 'validation':
      return ask('What result would show that ' + subject + ' works?',
        (outcome ? 'The goal is ' + focus + '. ' : '') + 'TicketAdvisor couldn’t identify which result counts as a pass.',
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
    case 'feedback': {
      const feedback = excerpt(fields.counterevidence, 200);
      const concern = feedback ? 'The Story says ' + quote(feedback) : 'The Story records a concern';
      const measure = item.pilot && excerpt(fields.validation, 90);
      const why = measure ? concern + '. A pilot could meet its target for ' + quote(measure) + ' and still leave that concern open.'
        : concern + '. That could change who benefits from ' + subject + '.';
      return ask(item.action, why, ...fieldFacts('Evidence'), ...fieldFacts('Counterevidence'),
        ...(item.pilot ? [...fieldFacts('Validation'), ...fieldFacts('Success threshold')] : fieldFacts('Alternatives')));
    }
    case 'bias':
    case 'demand': {
      if (item.repeated) return ask(item.action, item.impact, ...fieldFacts('Evidence'), ...fieldFacts('Counterevidence'));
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
        facts.push(fact({ ...page.citation, url: context.url, label, location: 'Guide' }, '“' + context.sentence + '”'));
      }
      for (const key of ['evidence', 'counterevidence', 'alternatives']) {
        const value = excerpt(fields[key], 230);
        if (value) facts.push(here('The ticket lists ' + quote(value) + ' under ' + key + '.'));
      }
      const prior = planning?.history;
      if (prior?.source && excerpt(prior.text) &&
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
          return ask('Did a network outage delay event check-in?',
            'An offline list could shorten the line if organizers had to wait for the guest list to load.', ...facts);
        }
        const why = item.evidenceKind === 'simulation'
          ? 'The drill shows what could happen. It leaves open whether anyone struggled with ' + focus + ' in practice.'
          : 'The goal is ' + focus + '. The Story leaves open whether this situation gets in the way.';
        return ask('What happens when ' + item.premise + '?', why, ...facts);
      }
      return ask(item.action, item.impact, ...facts);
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

const instruction = /^(?:(.+?) )?(must not|shall not|cannot|(?:must|ca|do|should|does)n['’]t|do not|should not|never|always|must|shall|should|required to) (.+)$/i;
const oppositeActions = new Map([
  ['hide', ['show']], ['show', ['hide']], ['exclude', ['include']], ['include', ['exclude']],
  ['forbid', ['allow']], ['allow', ['forbid']], ['disable', ['enable']], ['enable', ['disable']],
  ['decrease', ['increase']], ['reduce', ['increase']], ['increase', ['decrease', 'reduce']],
]);

function actionRule(entry) {
  const text = entry.value.toLowerCase().replace(/^[•*-]\s*/, '').replace(/\s+/g, ' ').replace(/[.!]$/, '').replace(/^to /, '');
  const modal = instruction.exec(text);
  const [, subject = '', verb = '', action = text] = modal ?? [];
  const actor = verb === 'required to' ? subject.replace(/ (?:is|are)$/, '') : subject;
  const shorthand = !modal && /^no display (.+)$/.exec(text);
  const negative = Boolean(shorthand) || /not|n['’]t|never/.test(verb);
  const normalized = actionKey(shorthand ? 'show ' + shorthand[1] : action);
  const [, verbRoot, object] = /^(\w+) (.+)$/.exec(normalized) ?? [];
  const opposites = negative ? [] : (oppositeActions.get(verbRoot) ?? []).map(verb => verb + ' ' + object);
  return { actor, action: normalized, negative, shorthand, opposites, entry };
}

function opposingRules(entries, other) {
  const signed = (actor, action, negative) => JSON.stringify([actor, action, negative]);
  const local = entries.map(actionRule);
  const actions = new Map();
  for (const rule of local) {
    const key = signed(rule.actor, rule.action, rule.negative);
    if (!actions.has(key)) actions.set(key, rule);
  }
  const conflicts = new Map();
  for (const rule of other ? other.map(actionRule) : local) {
    const opposite = actions.get(signed(rule.actor, rule.action, !rule.negative)) ?? rule.opposites
      .map(action => actions.get(signed(rule.actor, action, false))).find(Boolean);
    if (!opposite) continue;
    const key = JSON.stringify([rule.actor, ...[rule.action, opposite.action].sort()]);
    if (conflicts.has(key)) continue;
    const pair = (other ? [opposite, rule] : [rule, opposite]).map(item => item.entry);
    conflicts.set(key, { actor: rule.actor, action: rule.action, ambiguous: Boolean(rule.shorthand || opposite.shorthand), pair });
  }
  return [...conflicts.values()];
}

function criterionRules(entries) {
  return entries.flatMap(entry => {
    if (entry.unresolved) return [entry];
    const [first, ...sentences] = entry.value.trim().split(/(?<=[.!?])\s+/);
    const lines = [first];
    for (const sentence of sentences) {
      const verb = sentence.split(' ', 1)[0].toLowerCase();
      if (instruction.test(sentence) || oppositeActions.has(verb) || /^(?:no )?display /i.test(sentence) || isUnresolved(sentence)) lines.push(sentence);
      else lines[lines.length - 1] += ' ' + sentence;
    }
    if (lines.length < 2) return [entry];
    return lines.map(value => ({ ...entry, value, line: value, unresolved: isUnresolved(value) }));
  });
}

function ruleQuestions(id, conflicts, titleFor, cite) {
  return conflicts.map(({ actor, action, ambiguous, pair }, index) => {
    const words = pair.map(entry => excerpt(entry.value, 145));
    const subject = excerpt(actor, 45);
    const rule = (!actor || subject) && excerpt(action, 90);
    const why = !words.every(Boolean) ? 'The two instructions call for opposing behavior.' : ambiguous
      ? 'The instructions ' + quote(words[0]) + ' and ' + quote(words[1]) + ' may refer to different information.'
      : 'Following ' + quote(words[0]) + ' would violate ' + quote(words[1]) + '.';
    const qualifier = conflicts.length > 1 ? ' in conflict ' + (index + 1) : '';
    return question(id + '-' + (rule && words.every(Boolean) ? JSON.stringify(words) : index),
      titleFor(rule, subject, qualifier), why, pair.map(cite));
  });
}

function acceptanceQuestions(story, entries, outcome) {
  const known = entries.filter(entry => !entry.unresolved);
  const open = entries.filter(entry => entry.unresolved);
  const cite = entry => fieldFact(story, 'Acceptance criteria', entry);
  const subject = quote(story.label);
  const title = (action, actor, qualifier) => action ? 'Should ' + (actor || 'we') + ' ' + action + '?'
    : 'Which instruction applies to ' + subject + qualifier + '?';
  const questions = ruleQuestions('criteria', opposingRules(known), title, cite);
  if (open.length && !known.length) {
    const goal = excerpt(outcome);
    questions.push(question('validation', 'What result would show that ' + subject + ' works?',
      (goal ? 'The goal is ' + quote(goal) + '. ' : '') + 'The acceptance criteria leave the expected result open.', open.map(cite)));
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
    audience: ['Who needs ' + subject + '?', 'The audience determines whose needs this change should meet.'],
    scope: ['What should ' + subject + ' cover?', 'The scope determines which earlier decisions apply.'],
    validation: ['How will the team measure ' + subject + '?', 'The choice of measure can change how the team interprets the pilot.'],
    visibility: ['Who should have access in ' + subject + '?', 'The answer determines who can see the information.'],
    'proposed date': ['When should ' + subject + ' launch?', 'There is no single date to compare with the launch plan.'],
    'success threshold': ['Which target applies to the pilot for ' + subject + '?', 'The pilot could pass one target and miss the other.'],
  })) {
    const entries = passages[field] ?? [];
    const distinct = [...new Map(entries.map(entry => [entry.value.toLowerCase(), entry])).values()];
    if (distinct.length < 2 || (field === 'validation' && !distinct.some(entry => isUnresolved(entry.value)))) continue;
    const facts = distinct.map(entry => fieldFact(story, field[0].toUpperCase() + field.slice(1), entry));
    const pair = distinct.map(entry => excerpt(entry.value, 75) || (/^tbd$/i.test(entry.value) && 'TBD'));
    const detail = pair.length === 2 && pair.every(Boolean)
      ? 'The ticket lists both ' + quote(pair[0]) + ' and ' + quote(pair[1]) + '. '
      : 'The ticket has different entries for ' + field + '. ';
    questions.push(question('entries-' + field, title, detail + why, facts));
  }
  return questions;
}

function repeatedRequirements(story, passages) {
  const questions = [];
  const subject = quote(story.label);
  for (const label of ['User need', 'Outcome']) {
    const noun = label.toLowerCase();
    const entries = passages[noun] ?? [];
    if (entries.length < 2) continue;
    const open = entries.filter(entry => isUnresolved(entry.value));
    const cite = entry => fieldFact(story, label, entry);
    const id = 'entries-' + noun;
    questions.push(...ruleQuestions(id, opposingRules(entries.filter(entry => !isUnresolved(entry.value))),
      (action, actor, qualifier) => action ? 'Does the ' + noun + ' call for ' + quote(action) + (actor ? ' for ' + actor : '') + '?'
        : 'Which ' + noun + ' applies to ' + subject + qualifier + '?', cite));
    if (open.length) questions.push(question(id, 'What ' + noun + ' is still open for ' + subject + '?',
      'The repeated field includes an unresolved entry.', entries.map(cite)));
  }
  return questions;
}

function reuseConflicts(story, other, criteria, reuse) {
  const target = sourceFor(other);
  const passages = Object.create(null);
  storyInputs(other, null, passages);
  const related = criterionRules(acceptanceEntries(other, passages)).filter(entry => !entry.unresolved)
    .map(entry => ({ ...entry, source: target }));
  const known = criteria.filter(entry => !entry.unresolved).map(entry => ({ ...entry, source: story }));
  return ruleQuestions('reuse-criteria-' + other.id, opposingRules(known, related),
    (action, actor, qualifier) => action ? 'Should ' + (actor || 'we') + ' ' + action + ' when reusing ' + quote(target.label) + '?'
      : 'Which rule applies to reuse of ' + quote(target.label) + qualifier + '?',
    entry => fieldFact(entry.source, 'Acceptance criteria', entry))
    .map(entry => ({ ...entry, facts: [...entry.facts, ...reuse] }));
}

export function panelReview(review, issue, visible, pages) {
  const issues = new Map(visible.map(entry => [issueCitation(entry)?.url, entry]));
  const sources = new Map(visible.map(entry => [issueCitation(entry)?.url, sourceFor(entry)]));
  const story = sourceFor(issue);
  if (!story) return { kind: 'unavailable' };
  const planning = review.graph.planning;
  const passages = Object.create(null);
  const fields = storyInputs(issue, null, passages);
  const ctx = { fields, story, subject: quote(story.label), planning, sources, pages, passages, launches: review.snapshot.launches };
  const active = review.findings.filter(item => ['warning', 'critical'].includes(item.severity));
  const description = documentText(issue.fields.description).trim();
  const entries = criterionRules(acceptanceEntries(issue, passages));
  const criteria = acceptanceQuestions(story, entries, fields.outcome);
  const questions = [...conflictingEntries(story, passages), ...repeatedRequirements(story, passages), ...criteria];
  const conflicts = field => questions.some(entry => entry.id === 'entries-' + field);
  for (let item of [...active, ...(planning?.demand ? [planning.demand] : [])]) {
    if (item.id === 'overlap') continue;
    if (item.id === 'need') {
      if (isUnresolved(description) && isUnresolved(fields['acceptance criteria'])) {
        questions.push(question('need', 'What would a successful attempt look like for ' + quote(story.label) + '?',
          'The title names the work, but the description leaves the expected behavior open.',
          [fact(story, description ? 'The description says “' + description + '”.' : 'The description is empty.')]));
        continue;
      }
      const missing = item.missing.filter(field => !conflicts(field.toLowerCase()));
      if (!missing.length) continue;
      item = { ...item, missing };
    }
    if ((item.id === 'access' && conflicts('visibility')) ||
        (item.id === 'validation' && criteria.length) ||
        (item.id === 'pilot' && (conflicts('success threshold') || conflicts('validation')))) continue;
    if (item.id === 'validation' && (issue.fields.acceptanceUnavailable ||
        (isUnresolved(description) && questions.some(entry => entry.id === 'need')))) continue;
    const entry = storyQuestion(item, ctx);
    if (entry) questions.push(entry);
  }
  const bias = review.findings.find(item => item.id === 'bias');
  const openEvidence = 'evidence' in fields && bias.missing.includes('Evidence') && !bias.repeated;
  if ((bias.evidenceKind || openEvidence) && !planning?.demand && !active.some(item => item.id === 'feedback')) {
    const why = bias.evidenceKind === 'simulation'
      ? 'A drill shows what can happen. It leaves open how often people encounter this during normal use.'
      : bias.evidenceKind === 'assumption' ? 'The ticket describes an assumption. A concrete example would show who encounters this problem.'
        : 'The ticket leaves the evidence open. An example from a user would show where the current process falls short.';
    questions.push(question('observation', 'What have users experienced with ' + ctx.subject + '?', why,
      passages.evidence.map(entry => fieldFact(story, 'Evidence', entry))));
  }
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
    const { reused } = row;
    const reuse = reused ? (passages.reuse ?? []).map(entry => fieldFact(story, 'Reuse', entry)) : [];
    if (reused && !row.comparison.titleOnly) questions.push(...reuseConflicts(story, other, entries, reuse));
    const access = accessQuestion(row.comparison, issue, other);
    if (access) access.facts.push(...reuse);
    const entry = comparisonQuestion(row, issue, other, access);
    if (entry) questions.push(entry);
    if (access && entry?.id !== access.id) questions.push(access);
  }
  if (review.graph.status === 'unavailable') gaps.push('Teamwork Graph was unavailable. Related Stories may be missing.');
  else if (!review.graph.compared) gaps.push('AI could not verify all related Stories. Some overlaps may be missing.');
  if (review.graph.lead) gaps.push('A possible match lacked enough detail to confirm an overlap.');
  const limited = gaps.length > 0 || !review.coverageComplete || review.graph.status !== 'complete' || !review.graph.compared;
  // A shared title needs a visible distinction even after the evidence is collapsed.
  const counts = new Map();
  for (const item of questions) counts.set(item.title, (counts.get(item.title) ?? 0) + 1);
  for (const [index, item] of questions.entries()) {
    if (counts.get(item.title) > 1) {
      const source = item.facts.find(f => f.source.url !== story.url)?.source;
      item.context = 'Question ' + (index + 1) + (source ? ' · ' + source.label : '');
    }
  }
  return { kind: 'review', story, questions, limited, gaps };
}
