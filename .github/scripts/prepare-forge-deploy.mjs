import { readFile, writeFile } from 'node:fs/promises';

const prefix = 'ari:cloud:ecosystem::app/';
const placeholder = '00000000-0000-4000-8000-000000000000';
const emptyId = '00000000-0000-0000-0000-000000000000';
const appIdFormat = /^ari:cloud:ecosystem::app\/[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$/;

async function prepareDeploymentManifest() {
  const appId = process.env.FORGE_APP_ID ?? '';
  const uuid = appId.slice(prefix.length).toLowerCase();
  if (appId !== appId.trim() || !appIdFormat.test(appId) || uuid === placeholder || uuid === emptyId) {
    throw new Error('FORGE_APP_ID must be a registered app ARI.');
  }

  const missing = ['FORGE_EMAIL', 'FORGE_API_TOKEN'].filter(name => !process.env[name]?.trim());
  if (missing.length) {
    throw new Error(`Missing deployment configuration: ${missing.join(', ')}.`);
  }

  const manifest = await readFile('manifest.yml', 'utf8');
  const lines = manifest.split(/(?<=\n)/);
  const content = lines.map(line => line.replace(/\r?\n$/, ''));
  const headers = content.filter(line => /^[^\s#]/.test(line));
  const appHeaders = headers.filter(line => line === 'app:');
  if (appHeaders.length !== 1 || headers.some(line => !/^[a-zA-Z][\w-]*:$/.test(line))) {
    throw new Error('Expected one plain top-level app block in manifest.yml.');
  }

  const appStart = content.indexOf('app:');
  const nextHeader = content.findIndex((line, index) => index > appStart && /^[^\s#]/.test(line));
  const appFields = content.slice(appStart + 1, nextHeader === -1 ? content.length : nextHeader);
  const directFields = appFields.filter(line => /^  [^\s#]/.test(line));
  const idLine = `  id: ${prefix}${placeholder}`;
  const ids = directFields.filter(line => /^  id:/.test(line));
  if (ids.length !== 1 || ids[0] !== idLine ||
      directFields.some(line => !/^  [a-zA-Z][\w-]*:/.test(line))) {
    throw new Error('Expected one app.id placeholder in manifest.yml.');
  }

  const index = appStart + 1 + appFields.indexOf(idLine);
  lines[index] = lines[index].replace(prefix + placeholder, appId);
  await writeFile('manifest.yml', lines.join(''));
}

try {
  await prepareDeploymentManifest();
} catch (error) {
  console.error(error.code ? 'Unable to read or write manifest.yml.' : error.message);
  process.exitCode = 1;
}
