import yargs from 'yargs';

import { greet, helloCommand } from './hello';

describe('greet', () => {
  it('returns greeting with default name', () => {
    expect(greet('world')).toBe('Hello, world!');
  });

  it('returns greeting with custom name', () => {
    expect(greet('Alice')).toBe('Hello, Alice!');
  });
});

describe('helloCommand', () => {
  const run = async (...argv: string[]) =>
    yargs(argv).command(helloCommand).exitProcess(false).fail(false).parseAsync();

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('greets the world when no name is given', async () => {
    await run('hello');
    expect(console.log).toHaveBeenCalledExactlyOnceWith('Hello, world!');
  });

  it('greets the given name', async () => {
    await run('hello', 'Alice');
    expect(console.log).toHaveBeenCalledExactlyOnceWith('Hello, Alice!');
  });

  it('rejects an empty name using the shared schema', async () => {
    await expect(run('hello', '')).rejects.toThrow('Name is required');
    expect(console.log).not.toHaveBeenCalled();
  });
});
