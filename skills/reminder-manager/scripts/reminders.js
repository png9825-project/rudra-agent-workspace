
const sqlite3 = require('sqlite3').verbose();
const moment = require('moment');

const DB_PATH = '/home/rudra/.openclaw/workspace/mission-control/database.sqlite';

let db;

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

function initializeDatabase() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) return reject(err);
            db.serialize(() => {
                db.run(`CREATE TABLE IF NOT EXISTS reminders (
                    id INTEGER PRIMARY KEY,
                    text TEXT,
                    due_at DATETIME,
                    business TEXT,
                    status TEXT DEFAULT 'pending',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )`, (err) => {
                    if (err) {
                        db.close();
                        return reject(err);
                    }
                    resolve();
                });
            });
        });
    });
}

initializeDatabase().then(() => {
    const args = parseArgs();
    const command = args.command;

    switch (command) {
        case 'add':
            const text = args.text;
            const at = args.at;
            const business = args.business || null;

            if (!text || !at) {
                console.error('Usage: add --text <text> --at <due_at> [--business <business_name>]');
                db.close();
                return;
            }

            let dueAt = moment(at).toISOString();
            if (dueAt === 'Invalid date') {
                console.error('Error: Could not parse due_at time.');
                db.close();
                return;
            }

            const stmt = db.prepare('INSERT INTO reminders (text, due_at, business) VALUES (?, ?, ?)');
            stmt.run(text, dueAt, business, function (err) {
                if (err) console.error('Error adding reminder:', err.message);
                else console.log(`Reminder added with ID: ${this.lastID}`);
                stmt.finalize(() => db.close());
            });
            break;

        case 'list':
            db.all("SELECT id, text, due_at, business, created_at FROM reminders WHERE status = 'pending' ORDER BY due_at ASC", [], (err, rows) => {
                if (err) console.error('Error listing reminders:', err.message);
                else {
                    if (rows.length === 0) console.log('No pending reminders.');
                    else {
                        console.log('Pending Reminders:');
                        rows.forEach(row => {
                            console.log(`ID: ${row.id}, Text: ${row.text}, Due: ${moment(row.due_at).format('YYYY-MM-DD HH:mm')}, Business: ${row.business || 'N/A'}`);
                        });
                    }
                }
                db.close();
            });
            break;

        case 'check':
            const now = moment().toISOString();
            db.all("SELECT id, text, due_at, business, created_at FROM reminders WHERE status = 'pending' AND due_at <= ? ORDER BY due_at ASC", [now], (err, rows) => {
                if (err) console.error('Error checking reminders:', err.message);
                else {
                    if (rows.length === 0) console.log('No reminders due or overdue.');
                    else {
                        console.log('Due or Overdue Reminders:');
                        rows.forEach(row => {
                            console.log(`ID: ${row.id}, Text: ${row.text}, Due: ${moment(row.due_at).format('YYYY-MM-DD HH:mm')}, Business: ${row.business || 'N/A'}`);
                        });
                    }
                }
                db.close();
            });
            break;

        case 'complete':
            const idToComplete = parseInt(args.id, 10);
            if (isNaN(idToComplete)) {
                console.error('Usage: complete --id <number>');
                db.close();
                return;
            }
            db.run("UPDATE reminders SET status = 'done' WHERE id = ?", [idToComplete], function (err) {
                if (err) console.error('Error completing reminder:', err.message);
                else if (this.changes === 0) console.log(`Reminder with ID ${idToComplete} not found.`);
                else console.log(`Reminder with ID ${idToComplete} marked as done.`);
                db.close();
            });
            break;

        default:
            console.log('Usage: node reminders.js <command> --text <text> --at <due_at> [--business <name>] [--id <id>]');
            db.close();
            break;
    }
}).catch((err) => {
    console.error('Failed to initialize database:', err.message);
    if (db) db.close();
    process.exit(1);
});
