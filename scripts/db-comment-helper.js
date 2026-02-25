
const Database = require('better-sqlite3');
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
                args[key] = true; // Handle boolean flags
            }
        }
    }
    return args;
}

async function main() {
    const args = parseArgs();

    const taskId = args.task_id;
    const agentName = args.agent_name;
    const comment = args.comment;

    if (!taskId || !agentName || !comment) {
        console.error('Usage: node db-comment-helper.js --task_id <id> --agent_name <name> --comment "<multi-line comment>"');
        process.exit(1);
    }

    const dbPath = path.resolve(__dirname, '../mission-control/database.sqlite');
    let db;
    try {
        db = new Database(dbPath);
        db.pragma('journal_mode = WAL'); // Enable WAL mode for better concurrency

        const stmt = db.prepare('INSERT INTO task_comments (task_id, agent_name, comment, timestamp) VALUES (?, ?, ?, CURRENT_TIMESTAMP)');
        stmt.run(taskId, agentName, comment);

        console.log('Comment successfully inserted.');
    } catch (error) {
        console.error('Error inserting comment:', error.message);
        process.exit(1);
    } finally {
        if (db) {
            db.close();
        }
    }
}

main();
