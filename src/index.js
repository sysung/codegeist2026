import { kvs } from '@forge/kvs';
import Resolver from '@forge/resolver';
import { viewerSources } from './atlassian.js';
import { createRelay } from './relay.js';

const resolver = new Resolver();
const enrollmentKey = 'component-enrollment';

const enrollmentStore = {
  get: () => kvs.get(enrollmentKey),
  set: (value) => kvs.set(enrollmentKey, value),
};

function withViewer(operation) {
  return async ({ context, payload }) => {
    if (!context.accountId) return { kind: 'denied' };
    try {
      return await operation(createRelay({ sources: viewerSources(), enrollmentStore }), context, payload);
    } catch (error) {
      // Forge handles product consent when the authentication error reaches the resolver boundary.
      if (error?.name === 'NEEDS_AUTHENTICATION_ERR') throw error;
      return { kind: 'unavailable', reason: 'source' };
    }
  };
}

resolver.define('getDecision', withViewer((relay, context) => relay.check(context.extension?.issue?.id)));
resolver.define('getEnrollment', withViewer((relay) => relay.readEnrollment()));
resolver.define('saveEnrollment', withViewer((relay, _context, payload) => relay.saveEnrollment(payload)));

export const handler = resolver.getDefinitions();
