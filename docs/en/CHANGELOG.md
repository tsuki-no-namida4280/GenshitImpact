# GenShit-Impact changelog

[繁體中文](../../CHANGELOG.md) · [简体中文](../../docs/zh-CN/CHANGELOG.md) · **English**

[Overview and setup](README.md) · [Roadmap](GUIDE.md#roadmap)

[V1.0.2](#v102) · [V1.0.1](#v101) · [V0.1.8](#v018)

<a id="v102"></a>

## V1.0.2 · 2026-12-18

Start with the team’s month, open a member’s day and select the hours you need. When urgent work comes in, you can check whose tasks will change before you commit.

### 1. Monthly workload heatmap

- Each row represents a member and each column a day. Numbers show scheduled hours. Darker blues indicate more hours, and orange marks days over eight hours. A lightning bolt flags urgent work and an exclamation mark flags overlaps.
- Hover over a date for the number of people scheduled, total hours and urgent tasks among the members in view. Hover over a cell to preview tasks or click it for details.

### 2. Member lookup and details

- Click the magnifying glass beside “內容組” to search by name or role, including people with no tasks that day. Selecting someone else from “只看我的” returns to the team view without changing your identity.
- Click a name or avatar to see daily tasks, weekly hours and profile details. Drag the panel to either edge to dock it. Pin the person and date to compare schedules.
- The “•••” menu on a member’s row lets you add a task, insert urgent work or open the day for that person.

### 3. Select hours and use right-click shortcuts

Drag left or right from an empty hour in day view. The preview shows start and end times, duration and any overlaps. Release to fill in the member and hours or press Esc to cancel.

To insert urgent work partway through a 13:00–18:00 booking, right-click the 14:00 slot and choose “插入急件”. The new task starts at 14:00.

### 4. Switch task types in the same editor

Click an empty slot and switch between regular and urgent work without losing the title, assignee, date, hours or notes. Review the impact before confirming any changes.

### 5. Choose the assignee and preview interruptions

| Where you start | Who gets the urgent task |
|---|---|
| Team toolbar | Search by name or role and select a person before confirming |
| My tasks toolbar | Your current identity |
| Member row, time slot or existing task | The member associated with that selection |

Changing the member or hours refreshes the list of tasks you can interrupt, the hours that will stay scheduled and the hours going to the backlog. The preview names the assignee even if nothing overlaps. The confirmation button and success message also show the name.

### 6. Day, week and two-week views

- **Day.** The member row and hour column highlight together as you move the pointer.
- **Week.** When a day has more than two tasks, urgent work appears first. Click “＋N 項” to expand just that member’s row.
- **Two weeks.** Numbers and bars show daily hours by default. Choose “顯示工作名稱” to see and drag task cards.

### 7. Display preferences and focus mode

Choose comfortable, standard or compact rows. Adjust the day timeline or hide notes, roles and weekend columns. The backlog starts collapsed and opens temporarily when you drag a task to its button.

Each browser saves preferences separately for each member identity. Focus mode temporarily hides top navigation and the backlog. Reloading returns to the regular layout.

### 8. Count overlapping hours once and return to your place

For one person, tasks scheduled for 09:00–12:00 and 10:00–13:00 occupy four hours. These figures describe scheduled time only. They do not measure attendance.

If you open a day from the member panel in month view, “返回月覽” takes you back to your previous scroll position.

### 9. Assignee checks and safeguards against mistakes

- The team toolbar previously selected you automatically. Confirmation now stays disabled until you choose someone. Drafts identify urgent tasks with no assignee yet.
- On confirmation, the board checks that each selected task still exists, belongs to the same person and day, and overlaps the urgent task. It skips completed tasks, other urgent work and any entries that no longer qualify.
- Jumping to a backlog item expands the backlog and exits focus mode if needed so the card is visible.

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
