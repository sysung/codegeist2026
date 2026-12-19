// Count a single stated event, never a survey response about an event.
const statement = /^(\d+) (?:out of |of )(\d+) ([\p{L}]+(?:-[\p{L}]+)?) failed (?:at|in) (?:the )?([\p{L}][\p{L}\d'-]*(?: [\p{L}\d'-]+){0,5})\.?$/iu;
const countPair = /\d(?:\s+(?:failures?|failed(?: attempts?)?))?(?:\s+(?:out of|of|in)\s+|\s*\/\s*)[+\-−]?\d/i;
const qualified = /\b(?:assum\w*|hypothes\w*|simulat\w*|drills?|mock\w*|fictional|rehearsals?|dry[- ]runs?|tabletop|tests?|testing|sandbox)\b/i;
const ambiguous = /\b(?:and|or|if|when|while|because|due|during|after|before|except|with|without|unknown|unspecified|near|last|this|next|since|until|today|yesterday)\b/i;
const percent = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 2 });

function rateText(failed, total) {
  if (failed > 0 && failed / total < 0.0001) return '<0.01%';
  if (failed < total && (total - failed) / total < 0.0001) return '>99.99%';
  return percent.format(failed / total);
}

export function failureCounts(fields, repeated) {
  const problem = (impact, action) => ({ severity: 'warning', label: 'Check failure counts', impact, action, rates: [] });
  if (repeated.has('evidence') || repeated.has('counterevidence')) {
    return { ...problem('The same evidence field appears more than once.', 'Which entry is current?'), label: 'Repeated evidence' };
  }
  const counts = [];
  for (const key of ['evidence', 'counterevidence']) {
    const value = fields[key]?.trim().replace(/\s+/g, ' ');
    if (!value || !countPair.test(value) || !/\bfail(?:ed|ures?)\b/i.test(value)) continue;
    if (qualified.test(value)) {
      return problem('The counts may describe a drill or assumption.', 'Which counts reflect actual attempts?');
    }
    const match = value.length <= 160 && statement.exec(value);
    if (!match || match[3].length > 30 || match[4].length > 48 || ambiguous.test(match[4])) {
      return problem('The failed attempts and their setting are unclear.', 'How many attempts failed, out of how many, and where?');
    }
    const failed = Number(match[1]);
    const total = Number(match[2]);
    if (!Number.isSafeInteger(failed) || !Number.isSafeInteger(total) || failed > total || !total) {
      const impact = !total ? 'Zero attempts give no failure rate.'
        : failed > total ? 'Failures exceed the total attempts.' : 'These counts are too large to calculate reliably.';
      return problem(impact, 'What were the actual failure and attempt counts?');
    }
    const setting = match[4][0].toUpperCase() + match[4].slice(1);
    counts.push({ key, failed, total, unit: match[3].toLowerCase(), setting, rate: rateText(failed, total) });
  }
  if (!counts.length) return null;
  const [first, second] = counts;
  if (second && first.unit !== second.unit) {
    return problem('The reports count different things.', 'What should count as one attempt in both settings?');
  }
  if (second && first.setting.toLowerCase() === second.setting.toLowerCase()) {
    return problem('Both counts name the same setting.', 'Which groups or time periods do they cover?');
  }
  return {
    label: `Reported failures · ${first.unit}`,
    severity: 'warning',
    impact: counts.map(({ setting, rate, failed, total }) => {
      const summary = `${setting} ${rate} (${failed}/${total})`;
      return summary.length <= 26 ? summary.replaceAll(' ', '\u00a0') : summary;
    }).join(' · '),
    action: counts.some(({ failed }) => failed > 0) ? 'Which failures, if any, could this change prevent?'
      : 'Did these attempts include the conditions that concern users?',
    rates: counts,
  };
}
