
const fs = require('fs');
const path = require('path');

function parseArgs() {
    const args = {};
    for (let i = 2; i < process.argv.length; i++) {
        const arg = process.argv[i];
        if (arg.startsWith('--')) {
            const key = arg.substring(2);
            const nextArg = process.argv[i + 1];
            if (nextArg && !nextArg.startsWith('--')) {
                args[key] = nextArg;
                i++;
            } else {
                args[key] = true;
            }
        } else if (!args.command) {
            args.command = arg;
        }
    }
    return args;
}

const args = parseArgs();
const command = args.command;

switch (command) {
    case 'process':
        if (!args.file) {
            console.error('Usage: process --file <path>');
            process.exit(1);
        }
        console.log(`Processing ${args.file}...`);
        // Simple mock for now
        const content = fs.readFileSync(args.file, 'utf8');
        console.log(`Extracted summary: ${content.substring(0, 100)}...`);
        console.log(`Suggested business: ${args.business || 'General'}`);
        break;

    case 'file':
        if (!args.file || !args.destination) {
            console.error('Usage: file --file <path> --destination <path>');
            process.exit(1);
        }
        const destDir = path.dirname(args.destination);
        if (!fs.existsSync(destDir)) {
            fs.mkdirSync(destDir, { recursive: true });
        }
        fs.renameSync(args.file, args.destination);
        console.log(`Moved ${args.file} to ${args.destination}`);
        break;

    case 'summarize':
        if (!args.file) {
            console.error('Usage: summarize --file <path>');
            process.exit(1);
        }
        const text = fs.readFileSync(args.file, 'utf8');
        console.log(`Summary: ${text.substring(0, 200)}...`);
        break;

    default:
        console.log('Usage: node organizer.js <command> --file <path> [--destination <path>] [--business <category>]');
        break;
}
