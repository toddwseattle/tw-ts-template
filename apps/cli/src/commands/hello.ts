import { ExampleSchema } from '@tmpl/shared-types';
import type { CommandModule } from 'yargs';

interface HelloArgs {
  name: string;
}

const HelloArgsSchema = ExampleSchema.pick({ name: true });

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
  handler: (args) => {
    const result = HelloArgsSchema.safeParse(args);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }
    console.log(greet(result.data.name));
  },
};
