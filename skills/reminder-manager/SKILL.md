# reminder-manager

**Description:** Intelligent reminder and follow-up management system for personal and business tasks. Use to set time-based or event-based reminders, track follow-up statuses, and consolidate upcoming actions into a single view.

**Usage:**

This skill provides a Node.js script to manage reminders.

To use the `reminder-manager` skill, you will primarily interact with the `reminders.js` script located in the `scripts/` directory within this skill.

**Commands:**

*   **`add --text "text" --at "ISO-timestamp or relative time" [--business "category"]`**: Inserts a new reminder into the database.
    *   `--text`: The reminder text.
    *   `--at`: When the reminder is due. Can be an ISO 8601 timestamp (e.g., `2026-02-15T10:00:00Z`) or a relative time (e.g., `tomorrow at 9am`, `in 2 hours`, `next monday`).
    *   `--business`: (Optional) A category for the reminder (e.g., "work", "personal", "project X").

    *Example:*
    ```bash
    node scripts/reminders.js add --text "Call John about Q4 report" --at "2026-02-20T14:30:00Z" --business "Work"
    node scripts/reminders.js add --text "Pick up groceries" --at "tomorrow at 5pm"
    ```

*   **`list`**: Returns all pending reminders.

    *Example:*
    ```bash
    node scripts/reminders.js list
    ```

*   **`check`**: Returns reminders that are due or overdue.

    *Example:*
    ```bash
    node scripts/reminders.js check
    ```

*   **`complete --id <id>`**: Marks a reminder as done using its ID.

    *Example:*
    ```bash
    node scripts/reminders.js complete --id 123
    ```

**Database:**

The reminders are stored in the `/home/rudra/.openclaw/workspace/mission-control/database.sqlite` file in a table named `reminders`. The table schema is:
`id INTEGER PRIMARY KEY, text TEXT, due_at DATETIME, business TEXT, status TEXT (pending/done), created_at DATETIME DEFAULT CURRENT_TIMESTAMP`
