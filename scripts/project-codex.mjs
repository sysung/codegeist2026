import { readdirSync, existsSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const projectSkills = readdirSync(join(root, '.agents/skills')).filter(name => name.startsWith('speckit-'));
const personalRoots = [join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills'), join(homedir(), '.agents/skills')];
const paths = personalRoots.flatMap(dir => projectSkills.map(name => join(dir, name, 'SKILL.md')))
  .filter(existsSync).map(path => realpathSync(path));
const rules = [...new Set(paths)].map(path => `{path=${JSON.stringify(path)},enabled=false}`);
const flags = rules.length ? ['-c', `skills.config=[${rules.join(',')}]`] : [];
const child = spawnSync('codex', [...flags, ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
if (child.error) console.error(child.error.message);
process.exitCode = child.status ?? 1;
