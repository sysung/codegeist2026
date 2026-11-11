import { test } from 'node:test';

test('controlled hosted verification failure', () => {
  throw new Error('Intentional verification fixture. Remove after observing CI failure.');
});
