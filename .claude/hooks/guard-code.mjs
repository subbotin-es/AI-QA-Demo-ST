#!/usr/bin/env node
// PreToolUse hook (Edit|Write|MultiEdit): blocks code that CLAUDE.md section 3 forbids, before it is written.
// Exit 2 + stderr = the edit is refused and Claude sees the reason.
import { readFileSync } from 'node:fs';
import path from 'node:path';

let input;
try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); }

const ti = input.tool_input ?? {};
const file = String(ti.file_path ?? '');
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const rel = path.relative(projectDir, path.resolve(projectDir, file)).split(path.sep).join('/');

if (!/\.(ts|mts|cts)$/.test(rel)) process.exit(0);
const codeDirs = /^(tests|pages|fixtures|helpers|tools)\//;
if (!codeDirs.test(rel)) process.exit(0);

const chunks = [];
if (typeof ti.content === 'string') chunks.push(ti.content);
if (typeof ti.new_string === 'string') chunks.push(ti.new_string);
if (Array.isArray(ti.edits)) for (const e of ti.edits) if (typeof e?.new_string === 'string') chunks.push(e.new_string);
const code = chunks.join('\n');
if (!code) process.exit(0);

const rules = [
  [/\.waitForTimeout\s*\(/, 'page.waitForTimeout() is banned — use web-first assertions or expect.poll (rule 2)'],
  [/\b(test|describe)\.only\s*\(/, 'focused tests (.only) must never be committed'],
  [/(:\s*any\b|\bas\s+any\b|<any>)/, '`any` is banned — type it, or use unknown + narrowing (rule 5)'],
  [/https?:\/\/(www\.)?subbotin\.es/, 'hard-coded base URL — use baseURL and a relative path (rule 6)'],
  [/force\s*:\s*true/, '{ force: true } hides the bug we test for — never force an action'],
];
if (rel.startsWith('pages/')) {
  rules.push([/\bexpect\s*(\.|\()|from\s+['"]@playwright\/test['"][^;]*\bexpect\b|\{\s*[^}]*\bexpect\b[^}]*\}\s*from/, 'assertions do not belong in Page Objects — return locators, assert in tests (rule 3)']);
}

const hits = rules.filter(([re]) => re.test(code)).map(([, msg]) => `  • ${msg}`);
if (hits.length) {
  process.stderr.write(`Blocked by guard-code hook — ${rel}:\n${hits.join('\n')}\nChange the approach; do not try to work around this hook.\n`);
  process.exit(2);
}
process.exit(0);
