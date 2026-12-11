#!/usr/bin/env node
// PostToolUse hook (Edit|Write|MultiEdit): runs ESLint on the file just written.
// Errors only (--quiet). Exit 2 + stderr = Claude sees them immediately and fixes them. Silent until ESLint is installed.
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

let input;
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); }

const file = String(input.tool_input?.file_path ?? '');
if (!/\.(ts|mts|cts)$/.test(file)) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const eslintBin = path.join(projectDir, 'node_modules', 'eslint', 'bin', 'eslint.js');
const hasConfig = ['eslint.config.mjs', 'eslint.config.js', 'eslint.config.ts'].some((f) => existsSync(path.join(projectDir, f)));
if (!existsSync(eslintBin) || !hasConfig) process.exit(0);

const r = spawnSync(process.execPath, [eslintBin, '--no-warn-ignored', '--quiet', file], {
  cwd: projectDir, encoding: 'utf8', timeout: 55_000,
});
if (r.status === 0) process.exit(0);
const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(0, 40).join('\n');
process.stderr.write(`ESLint found problems in ${path.relative(projectDir, file)} — fix them now:\n${out}\n`);
process.exit(2);
