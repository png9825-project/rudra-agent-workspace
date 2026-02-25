
const yargs = require('yargs');

yargs()
  .command('hello <name>', 'Say hello', (yargs) => {
    yargs.positional('name', {
      describe: 'The name to greet',
      type: 'string'
    });
  }, (argv) => {
    console.log(`Hello, ${argv.name}!`);
  })
  .demandCommand(1, 'You need at least one command before moving on')
  .help()
  .parse();
