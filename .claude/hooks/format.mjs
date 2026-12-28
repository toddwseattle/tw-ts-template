// PostToolUse (Edit, Write): formats the file Claude just changed.
// Never blocks: a file that can't be formatted yet is caught later by lint.
import { readFile, realpath, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative } from 'node:path';
import { json } from 'node:stream/consumers';

try {
  const { tool_input: input } = await json(process.stdin);
  // Resolve symlinks so that "inside the project" means where the file really is
  const root = await realpath(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const file = await realpath(input.file_path);
  const path = relative(root, file);
  const outsideProject = path.startsWith('..') || isAbsolute(path);

  if (!outsideProject) {
    const { default: prettier } = await import('prettier');
    const { ignored, inferredParser } = await prettier.getFileInfo(file, {
      ignorePath: join(root, '.prettierignore'),
    });
    if (!ignored && inferredParser) {
      const before = await readFile(file, 'utf8');
      const options = await prettier.resolveConfig(file);
      const after = await prettier.format(before, { ...options, filepath: file });
      if (after !== before) await writeFile(file, after);
    }
  }
} catch {
  // Dependencies not installed, or the file doesn't parse yet
}
