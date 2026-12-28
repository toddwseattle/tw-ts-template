// PreToolUse (Bash) for the reviewer agent: blocks ordinary commands that would change the work
// under review. This is a guardrail against mistakes, not a sandbox: it doesn't stop rm,
// redirection or scripts, which a reviewer may need for temporary files.
//
// Registered in settings.json, not in reviewer.md, because Claude Code can skip hooks declared
// in an agent file. It therefore sees every Bash call and ignores all but the reviewer's.
import { json } from 'node:stream/consumers';

const GIT_READS = new Set(
  `blame cat-file describe diff diff-tree fetch for-each-ref grep log ls-files ls-remote ls-tree
   merge-base rev-list rev-parse shortlog show status version`.split(/\s+/),
);
// Subcommands that read or write depending on their first argument
const GIT_MIXED = {
  branch: [undefined, '--show-current', '--list', '-a', '-r', '-v', '-vv'],
  reflog: [undefined, 'show'],
  remote: [undefined, '-v', 'show', 'get-url'],
  stash: ['list', 'show'],
  tag: [undefined, '-l', '--list'],
  worktree: ['list'],
};
const GIT_VALUE_OPTIONS = ['-C', '-c', '--git-dir', '--work-tree', '--namespace'];

const PACKAGE_WRITES = new Set(
  `add add-library ci dedupe i import init-scope install link lint:fix lint:format patch prune publish
   remove rm un uninstall unlink up update upgrade version`.split(/\s+/),
);
const PACKAGE_VALUE_OPTIONS = ['--filter', '-F', '--dir', '-C', '--prefix'];

const GH_READS = new Set(['checks', 'diff', 'list', 'status', 'view']);
const WRAPPERS = new Set(['command', 'env', 'npx', 'sudo', 'time', 'xargs']);

// Splits a shell command line into simple commands, each a list of words. Quoted text stays
// inside its word, so searching for "git push" isn't mistaken for running it.
function parse(line) {
  const commands = [[]];
  let word = null;
  let quote = null;
  const endWord = () => {
    if (word !== null) commands.at(-1).push(word);
    word = null;
  };
  const text = line.replace(/\\\r?\n/g, ' ');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = null;
      else word += char;
    } else if (char === "'" || char === '"') {
      quote = char;
      word ??= '';
    } else if (char === '\\') {
      word = (word ?? '') + (text[++i] ?? '');
    } else if (/[;&|()`\n]/.test(char)) {
      endWord();
      commands.push([]);
    } else if (/\s/.test(char)) {
      endWord();
    } else {
      word = (word ?? '') + char;
    }
  }
  endWord();
  return commands;
}

function skipOptions(words, optionsWithValue) {
  let i = 0;
  while (words[i]?.startsWith('-')) i += optionsWithValue.includes(words[i]) ? 2 : 1;
  return words.slice(i);
}

// Returns what is blocked, or undefined
function findWrite(words) {
  const start = words.findIndex((word) => !/^\w+=/.test(word) && !WRAPPERS.has(word));
  if (start === -1) return undefined;
  const [program, ...args] = words.slice(start);
  const has = (pattern) => args.some((arg) => pattern.test(arg));

  switch (program) {
    case 'git': {
      const [subcommand, first] = skipOptions(args, GIT_VALUE_OPTIONS);
      if (!subcommand || GIT_READS.has(subcommand)) return undefined;
      return GIT_MIXED[subcommand]?.includes(first) ? undefined : `git ${subcommand}`;
    }
    case 'npm':
    case 'pnpm':
    case 'yarn': {
      const rest = skipOptions(args, PACKAGE_VALUE_OPTIONS);
      if (['exec', 'dlx', 'run'].includes(rest[0])) {
        const inner = rest.slice(1);
        return rest[0] === 'run' ? findWrite([program, ...inner]) : findWrite(inner);
      }
      if (PACKAGE_WRITES.has(rest[0])) return `${program} ${rest[0]}`;
      return ['eslint', 'prettier'].includes(rest[0]) ? findWrite(rest) : undefined;
    }
    case 'gh':
      return GH_READS.has(args[1]) ? undefined : `gh ${args.slice(0, 2).join(' ')}`;
    case 'sed':
      return has(/^(-[a-zA-Z]*i|--in-place)/) ? 'sed -i' : undefined;
    case 'perl':
      return has(/^-[a-zA-Z]*i/) ? 'perl -i' : undefined;
    case 'prettier':
      return has(/^(-w|--write)$/) ? 'prettier --write' : undefined;
    case 'eslint':
      return has(/^--fix$/) ? 'eslint --fix' : undefined;
    default:
      return undefined;
  }
}

const { agent_type: agent, tool_input: input } = await json(process.stdin);
const commands = agent === 'reviewer' ? parse(input.command ?? '') : [];
const blocked = commands.map(findWrite).find(Boolean);

if (blocked) {
  console.error(
    `The reviewer reports problems and doesn't change the repo, so \`${blocked}\` is blocked. Put what you found in the report instead.`,
  );
  process.exitCode = 2;
}
