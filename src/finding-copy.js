const missingNeed = {
  'User need': ['User problem unclear', 'The team could solve the wrong problem.', 'Describe the task one user struggles to finish.'],
  Outcome: ['User benefit unclear', 'The requested change has no stated benefit.', 'Name what users should be able to do afterward.'],
  Audience: ['Audience unclear', 'Different users may need different solutions.', 'Name the group that experiences the problem.'],
};
const needDetails = {
  Audience: 'who is affected',
  'User need': 'what they need',
  Outcome: 'what should improve',
};
const list = new Intl.ListFormat('en');

function finding(severity, label, impact, action) {
  return { severity, label, impact, action };
}

function shortStatement(value, fallback) {
  if (!value || value.length > 74 || /https?:\/\//i.test(value)) return fallback;
  return value[0].toUpperCase() + value.slice(1).replace(/[.!?]?$/, '.');
}

export function intakeFinding(id, missing, fields, evidenceKind) {
  const met = (...copy) => finding('positive', ...copy);
  const warn = (...copy) => finding('warning', ...copy);
  switch (id) {
    case 'need':
      if (missing.length === 1) return warn(...missingNeed[missing[0]]);
      if (missing.length > 1) {
        const gaps = Object.keys(needDetails).filter((field) => missing.includes(field));
        return warn(`Missing ${list.format(gaps).toLowerCase()}`, 'The team lacks enough detail to scope the Story.',
          `Describe ${list.format(gaps.map((field) => needDetails[field]))}.`);
      }
      return met('User and benefit stated', shortStatement(fields.outcome, 'The Story names an outcome for its users.'), 'Confirm the intended benefit with an affected user.');
    case 'validation':
      if (missing.includes('Acceptance criteria')) {
        return warn('Acceptance criteria missing', 'The team lacks a clear way to verify delivery.', 'Write one observable result for the proposed behavior.');
      }
      return met('Acceptance criteria stated', 'The Story describes what the delivered change should do.', 'Use the saved criteria to check the feature.');
    case 'access':
      if (!missing.includes('Visibility')) {
        return met('Visibility rule stated', shortStatement(fields.visibility, 'The Story names who can see the feature.'), 'Check the feature with an allowed and a restricted viewer.');
      }
      if ('visibility' in fields) {
        return warn('Visibility rule unresolved', 'The Story leaves an access decision open.', 'Name who can see it and who can change it.');
      }
      break;
    case 'risk':
      if (!missing.length) return met('Tradeoff review recorded', 'The owner has a starting point for comparing options.', 'Check the risk assessment against the current workaround.');
      break;
    case 'bias':
      if (evidenceKind === 'assumption') {
        return finding('context', 'Assumption recorded', 'The Story still needs an observation.', 'Record what happens in the current workflow.');
      }
      if (evidenceKind === 'simulation') {
        return finding('context', 'Simulation recorded', 'Real-world frequency is still open.', 'Measure what happens in the current workflow.');
      }
      if (!missing.includes('Evidence')) return met('Supporting evidence recorded', 'The owner can inspect the basis for the proposal.', 'Check whether the example represents the target users.');
      break;
    case 'overlap':
      if (!missing.length) return met('Prior work documented', 'The Story records what the owner knows about earlier work.', 'Check whether earlier decisions still apply.');
      break;
  }
  return { severity: 'context' };
}
