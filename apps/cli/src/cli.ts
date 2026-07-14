import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

import { helloCommand } from './commands/hello.js';

yargs(hideBin(process.argv))
  .scriptName('cli')
  .command(helloCommand)
  .demandCommand(1, 'Specify a command. Run --help to see available commands.')
  .strict()
  .help()
  .parseAsync();
