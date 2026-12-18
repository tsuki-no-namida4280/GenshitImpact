# GenShit-Impact changelog

[繁體中文](../../CHANGELOG.md) · [简体中文](../../docs/zh-CN/CHANGELOG.md) · **English**

[Overview and setup](README.md) · [Roadmap](GUIDE.md#roadmap)

[V1.0.1](#v101) · [V0.1.8](#v018)

<a id="v101"></a>

## V1.0.1 · 2026-12-18

This first update since V0.1.8 improves dialogs, drafts and dragging, adds a separate test board and fixes a bug that made unsaved edits disappear after a few seconds.

### 1. Visual feedback and dialogs

- Borders on selected buttons and clearer hover effects make it easier to see which option is under the pointer.
- Smoother opening and closing animations make dialogs feel less abrupt.
- Drag notifications and content editors out of the way to check another member’s schedule or compare time slots while editing.
- Other dialogs also have more visible drag handles and thicker borders so you can see where to grab them and avoid accidental clicks.

**Project-wide design decision.** Nested dialogs should stack. Closing the top one should take you back one level so you can pick up where you left off. Future updates will gradually apply this behavior to task editors, idea details and notifications.

### 2. A dedicated Codex test board

AI agents and team members can try out operations separately from day-to-day scheduling.

- Both boards run the same code. Each has its own database, schedules, members, attachments and notifications.
- Agents can create, delete and drag tasks or try other actions without changing the everyday schedule or sending test notifications to its users.
- An orange “Codex 測試” label helps distinguish the test board when both windows are open.

### 3. Persistent drafts and redesigned reminders

Previously, after accidentally closing an editor, you had only a few seconds to recover unsaved work. Drafts now stay available so you can return after a misclick or switch to another task first.

- **Persistent reminder.** An animated reminder with a bright rainbow border draws attention to unfinished edits. It stays visible and you can drag it away from the schedule.
- **Multiple drafts.** Keep several unfinished edits at once. Select a reminder to reopen the corresponding draft.
- **Local storage.** Drafts live in the current browser’s local database. If the original task has changed or been deleted, you can open the draft as a new task.

How you close the editor determines whether it creates a draft.

| Action | Result |
|---|---|
| Click outside the dialog | The editor closes and keeps your unsaved changes. Use the persistent reminder to resume editing. |
| Click × or Cancel, or press Esc | The editor treats this as intentional and closes without creating a new draft. |

### 4. Redesigned deletion prompt

A confirmation dialog styled to match the board replaces the browser’s built-in deletion prompt.

### 5. Variable-speed vertical scrolling while dragging

When you drag a task across member rows, scrolling responds to pointer position and time at the edge. This gives you time to drop the task one row away and lets you move quickly over longer distances.

| Action | Board response |
|---|---|
| Reach the top or bottom edge | Reveals the adjacent row and briefly pauses for precise placement. |
| Stay at the edge | Gradually accelerates, reaching the maximum speed for that position after about 1.4 seconds. |
| Move closer to the edge | Scrolls faster. |
| Move inward near the target | Slows down gradually and stops as soon as you leave the edge zone. |
| Reverse direction suddenly | Resets to a slow speed to avoid overshooting the target. |

### 6. Extensibility as a long-term goal

V1.0.1 makes extensibility a project goal. Future features should preserve schedules, notes and task relationships. The following directions have no assigned release dates.

| Area | Options under consideration |
|---|---|
| Data integration | External databases, APIs, Excel imports and exports, and connections to existing business systems. |
| Online collaboration | Better live updates, shared editing, conflict resolution and recovery after disconnection. |
| Accounts and permissions | Individual accounts and roles for administrators, supervisors, members and read-only guests. |
| Network access | Restrict sign-in and editing to designated local networks or a corporate VPN. |
| Multiple teams | Separate department boards with selective schedule sharing for cross-team work. |
| Scale | Evaluate member count, task count, historical data volume and concurrent users separately. |

<a id="v018"></a>

## V0.1.8 · Previous feature set

V0.1.8 already supported day, week and two-week schedules, task search, urgent tasks, backlog handoffs, next-workday continuation, change notifications and “火花與熱點” (Ideas). These features form the baseline for comparing later releases.
