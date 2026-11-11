import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../.github/scripts/prepare-forge-deploy.mjs', import.meta.url));
const manifest = readFileSync(new URL('../manifest.yml', import.meta.url), 'utf8');
const prefix = 'ari:cloud:ecosystem::app/';
const placeholder = prefix + '00000000-0000-4000-8000-000000000000';
const registered = prefix + '12345678-abcd-4321-8123-123456789abc';
const email = 'fixture@example.invalid';
const token = 'fixture-token-for-redaction-check';

function prepare(source, overrides = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'decision-relay-forge-'));
  const path = join(cwd, 'manifest.yml');
  try {
    writeFileSync(path, source);
    const result = spawnSync(process.execPath, [script], {
      cwd,
      encoding: 'utf8',
      env: { FORGE_APP_ID: registered, FORGE_EMAIL: email, FORGE_API_TOKEN: token, ...overrides },
    });
    assert.ifError(result.error);
    const output = result.stdout + result.stderr;
    assert.ok(!output.includes(email));
    assert.ok(!output.includes(token));
    return { status: result.status, output, content: readFileSync(path, 'utf8') };
  } finally {
    rmSync(cwd, { force: true, recursive: true });
  }
}

test('sets only app.id while preserving manifest bytes and line endings', () => {
  for (const source of [manifest, manifest.replaceAll('\n', '\r\n')]) {
    const result = prepare(source);
    assert.equal(result.status, 0, result.output);
    assert.equal(result.content, source.replace(placeholder, registered));
  }
});

test('rejects unconfigured or invalid app IDs without editing the manifest', () => {
  const invalidIds = [
    undefined, '', ' ', ` ${registered}`, `${registered}\n`, 'invalid',
    registered.slice(prefix.length), prefix + '00000000-0000-0000-0000-000000000000',
    placeholder,
  ];
  for (const value of invalidIds) {
    const result = prepare(manifest, { FORGE_APP_ID: value });
    assert.equal(result.status, 1);
    assert.match(result.output, /FORGE_APP_ID/);
    assert.equal(result.content, manifest);
  }
});

test('rejects missing or blank credentials without editing the manifest', () => {
  for (const name of ['FORGE_EMAIL', 'FORGE_API_TOKEN']) {
    for (const value of [undefined, '', ' ']) {
      const result = prepare(manifest, { [name]: value });
      assert.equal(result.status, 1);
      assert.ok(result.output.includes(name));
      assert.equal(result.content, manifest);
    }
  }
});

test('rejects absent, unexpected, duplicate, or ambiguous app identities', () => {
  const idLine = `  id: ${placeholder}`;
  const invalidManifests = [
    manifest.replace(/^app:[\s\S]*$/m, ''),
    manifest.replace(idLine + '\n', ''),
    manifest.replace(placeholder, registered),
    manifest.replace(idLine, `${idLine}\n${idLine}`),
    manifest.replace(idLine, `${idLine}\n  "id": ${registered}`),
    manifest + `app:\n${idLine}\n`,
  ];
  for (const source of invalidManifests) {
    const result = prepare(source);
    assert.equal(result.status, 1);
    assert.match(result.output, /manifest\.yml/);
    assert.equal(result.content, source);
  }
});
