import { deepEqual, equal } from 'node:assert/strict';
import { test } from 'node:test';
import { createRelay } from '../src/relay.js';

const enrollment = { projectId: '10001', componentId: '10002', pageId: '10003' };
const issueId = '10004';
const passage = 'Payment retries must reuse the original idempotency key.';

function decisionPage(status = 'Accepted') {
  const lines = [
    'Decision ID: PAY-ADR-01',
    `Status: ${status}`,
    'Owner: Payments Architecture',
    `Jira project ID: ${enrollment.projectId}`,
    `Jira component ID: ${enrollment.componentId}`,
    `Decision: ${passage}`,
  ];
  return {
    id: enrollment.pageId,
    status: 'current',
    version: { number: 3 },
    body: { atlas_doc_format: { value: JSON.stringify({
      type: 'doc',
      version: 1,
      content: lines.map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
    }) } },
    _links: { base: 'https://example.atlassian.net/wiki' },
  };
}

function harness({ page = decisionPage(), readable = true, components = [enrollment.componentId], admin = false } = {}) {
  let stored = enrollment;
  let pageReads = 0;
  const relay = createRelay({
    sources: {
      canAdminister: async () => admin,
      readIssue: async () => readable ? {
        id: issueId,
        fields: {
          project: { id: enrollment.projectId },
          components: components.map((id) => ({ id })),
        },
      } : null,
      readPage: async () => { pageReads++; return page; },
    },
    enrollmentStore: {
      get: async () => stored,
      set: async (value) => { stored = value; },
    },
  });
  return { relay, stored: () => stored, pageReads: () => pageReads };
}

test('shows the accepted decision passage, owner, observed version, and source link', async () => {
  const { relay } = harness();
  deepEqual(await relay.check(issueId), {
    kind: 'decision',
    decision: {
      id: 'PAY-ADR-01', owner: 'Payments Architecture', passage, version: 3,
      url: 'https://example.atlassian.net/wiki/pages/viewpage.action?pageId=10003',
    },
  });
});

test('returns only an unavailable result when the page is restricted after an authorized read', async () => {
  equal((await harness().relay.check(issueId)).kind, 'decision');
  deepEqual(await harness({ page: null }).relay.check(issueId), { kind: 'unavailable', reason: 'source' });
});

test('requires readable issue and matching component before reading the decision page', async () => {
  const restricted = harness({ readable: false });
  deepEqual(await restricted.relay.check(issueId), { kind: 'unavailable', reason: 'source' });
  equal(restricted.pageReads(), 0);

  const unrelated = harness({ components: ['98765'] });
  deepEqual(await unrelated.relay.check(issueId), { kind: 'out-of-scope' });
  equal(unrelated.pageReads(), 0);
});

test('withholds a published proposed or superseded decision', async () => {
  for (const status of ['Proposed', 'Superseded']) {
    deepEqual(await harness({ page: decisionPage(status) }).relay.check(issueId), {
      kind: 'unavailable', reason: 'no-accepted-decision',
    });
  }
});

test('checks Jira admin permission on reads and writes before exposing or changing enrollment', async () => {
  const { relay, stored } = harness();
  deepEqual(await relay.readEnrollment(), { kind: 'denied' });
  deepEqual(await relay.saveEnrollment({ ...enrollment, pageId: '9999' }), { kind: 'denied' });
  deepEqual(stored(), enrollment);
});

test('validates and stores only the enrolled IDs for an administrator', async () => {
  const { relay, stored } = harness({ admin: true });
  deepEqual(await relay.saveEnrollment({ ...enrollment, pageId: 'wiki/123' }), { kind: 'invalid' });
  deepEqual(stored(), enrollment);
  const next = { ...enrollment, pageId: '9999' };
  deepEqual(await relay.saveEnrollment({ ...next, ignored: 'text' }), { kind: 'enrollment', enrollment: next });
  deepEqual(await relay.readEnrollment(), { kind: 'enrollment', enrollment: next });
});
