import type { CommandModule } from 'yargs';

interface HelloArgs {
  name: string;
}

export function greet(name: string): string {
  return `Hello, ${name}!`;
}

export const helloCommand: CommandModule<Record<string, unknown>, HelloArgs> = {
  command: 'hello [name]',
  describe: 'Greet someone',
  builder: (yargs) =>
    yargs.positional('name', {
      type: 'string',
      default: 'world',
      describe: 'Name to greet',
    }),
  handler: ({ name }) => {
    console.log(greet(name));
  },
};
