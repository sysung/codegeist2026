const fields = ['projectId', 'componentId', 'pageId'];

export const isId = (value) => typeof value === 'string' && /^[1-9][0-9]*$/.test(value);

export function parseEnrollment(input) {
  if (!fields.every((field) => isId(input?.[field]))) return null;
  return Object.fromEntries(fields.map((field) => [field, input[field]]));
}

function parseDecision(page, enrollment) {
  const version = page?.version?.number;
  const document = JSON.parse(page?.body?.atlas_doc_format?.value ?? 'null');
  if (page?.id !== enrollment.pageId || page.status !== 'current' ||
      !Number.isSafeInteger(version) || version < 1 ||
      document?.type !== 'doc' || !Array.isArray(document.content)) return null;

  const metadata = new Map();
  for (const paragraph of document.content) {
    if (paragraph.type !== 'paragraph' || !Array.isArray(paragraph.content) ||
        !paragraph.content.every((node) => node.type === 'text' && typeof node.text === 'string')) continue;
    const text = paragraph.content.map((node) => node.text).join('');
    const match = /^(Decision ID|Status|Owner|Jira project ID|Jira component ID|Decision): (.+)$/.exec(text);
    if (!match) continue;
    if (metadata.has(match[1])) return null;
    metadata.set(match[1], match[2]);
  }

  if (metadata.size !== 6 || metadata.get('Status') !== 'Accepted' ||
      metadata.get('Jira project ID') !== enrollment.projectId ||
      metadata.get('Jira component ID') !== enrollment.componentId ||
      [...metadata.values()].some((value) => !value.trim())) return null;

  const base = new URL(page._links?.base);
  if (base.protocol !== 'https:' || base.username || base.password) return null;
  const url = new URL('/wiki/pages/viewpage.action', base);
  url.searchParams.set('pageId', enrollment.pageId);
  return {
    id: metadata.get('Decision ID'),
    owner: metadata.get('Owner'),
    passage: metadata.get('Decision'),
    version,
    url: url.href,
  };
}

export function createRelay({ sources, enrollmentStore }) {
  return {
    async readEnrollment() {
      if (!await sources.canAdminister()) return { kind: 'denied' };
      return { kind: 'enrollment', enrollment: await enrollmentStore.get() ?? null };
    },

    async saveEnrollment(input) {
      if (!await sources.canAdminister()) return { kind: 'denied' };
      const enrollment = parseEnrollment(input);
      if (!enrollment) return { kind: 'invalid' };
      await enrollmentStore.set(enrollment);
      return { kind: 'enrollment', enrollment };
    },

    async check(issueId) {
      if (!isId(issueId)) return { kind: 'unavailable', reason: 'source' };

      const issue = await sources.readIssue(issueId);
      if (issue?.id !== issueId || !isId(issue.fields?.project?.id) ||
          !Array.isArray(issue.fields?.components)) return { kind: 'unavailable', reason: 'source' };

      const enrollment = parseEnrollment(await enrollmentStore.get());
      if (!enrollment) return { kind: 'unavailable', reason: 'setup' };
      if (issue.fields.project.id !== enrollment.projectId ||
          !issue.fields.components.some(({ id }) => id === enrollment.componentId)) {
        return { kind: 'out-of-scope' };
      }

      const page = await sources.readPage(enrollment.pageId);
      if (!page) return { kind: 'unavailable', reason: 'source' };
      try {
        const decision = parseDecision(page, enrollment);
        return decision
          ? { kind: 'decision', decision }
          : { kind: 'unavailable', reason: 'no-accepted-decision' };
      } catch {
        return { kind: 'unavailable', reason: 'source' };
      }
    },
  };
}
