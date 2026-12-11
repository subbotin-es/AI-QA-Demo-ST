#!/usr/bin/env node
// Stop hook: Claude may not finish while `tsc --noEmit` reports errors.
// Exit 2 + stderr = Claude keeps working on the errors. Runs once per stop (stop_hook_active guards loops).
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { /* no input */ }
if (input.stop_hook_active) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const tsc = path.join(projectDir, 'node_modules', 'typescript', 'bin', 'tsc');
if (!existsSync(tsc) || !existsSync(path.join(projectDir, 'tsconfig.json'))) process.exit(0);

const r = spawnSync(process.execPath, [tsc, '--noEmit', '-p', 'tsconfig.json'], {
  cwd: projectDir, encoding: 'utf8', timeout: 110_000,
});
if (r.status === 0) process.exit(0);
const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(0, 40).join('\n');
process.stderr.write(`Not done yet: TypeScript reports errors (npm run typecheck). Fix them before finishing:\n${out}\n`);
process.exit(2);
