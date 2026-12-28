// PreToolUse (Bash) for the reviewer agent: blocks the commands most likely to change the work
// under review. This is a guardrail against mistakes, not a sandbox.
import { json } from 'node:stream/consumers';

const READ_ONLY_GIT = new Set([
  'blame',
  'cat-file',
  'describe',
  'diff',
  'grep',
  'log',
  'ls-files',
  'ls-tree',
  'merge-base',
  'rev-list',
  'rev-parse',
  'shortlog',
  'show',
  'status',
]);

// `git`, any global options (some take a value), then the subcommand
const GIT = /\bgit((?:\s+(?:-[Cc]\s+\S+|--?[\w-]+(?:=\S+)?))*)\s+([a-z][\w-]*)/g;

const EDITS = [
  [/\bsed\b[^|;&\n]*\s(-[a-zA-Z]*i|--in-place)/, 'sed -i'],
  [/\s--(write|fix)\b/, '--write or --fix'],
  [/\blint:(fix|format)\b/, 'pnpm lint:fix or lint:format'],
  [
    /\bpnpm\b[^|;&\n]*\s(add|remove|update|add-library)\b/,
    'changing dependencies or packages',
  ],
];

const { tool_input: input } = await json(process.stdin);
const command = input.command ?? '';

const gitCommand = [...command.matchAll(GIT)]
  .map((match) => match[2])
  .find((subcommand) => !READ_ONLY_GIT.has(subcommand));
const edit = EDITS.find(([pattern]) => pattern.test(command));
const blocked = gitCommand ? `git ${gitCommand}` : edit?.[1];

if (blocked) {
  console.error(
    `The reviewer reports problems and doesn't change files, so ${blocked} is blocked. Put it in your findings instead.`,
  );
  process.exitCode = 2;
}
