# GenShit-Impact user guide

[繁體中文](../../專案說明書.md) · [简体中文](../../docs/zh-CN/GUIDE.md) · **English**

Desktop web app · V1.0.2 · 2026-12-18 · [Overview and setup](README.md) · [Changelog](CHANGELOG.md)

## What the board helps you do

The shared schedule starts with 25 sample members and supports up to 30. Directors, editors, camera operators and designers can see who’s busy, when people are free and which tasks need someone to take over. If a last-minute revision interrupts an edit, the unfinished work stays visible.

Members can adjust each other’s schedules directly. Moving a task, changing its hours and marking it complete are separate actions. The right edge of a block shows the scheduled end. Someone must still confirm completion. Routine changes require no percentage complete, remaining-hours estimate, separate deadline or supervisor approval.

## Reading the board

| Area | How it works |
|---|---|
| Day | Each member has one row with hourly slots from 08:00 to 22:00. The background changes from pale blue to apricot at noon and lavender at 18:00. |
| Task blocks | Color shows task type. Urgent tasks are red. Completed tasks fade and show a strikethrough. Hover or open a task for full notes. Overlapping tasks appear on separate lines. |
| Backlog (待辦工作) | Click the arrow beside the count to expand. Interrupted tasks retain the previous assignee, remaining hours and notes. |
| Week and two weeks | Read task names by week or compare hours over two weeks. In two-week view, select “顯示工作名稱” before dragging tasks. |
| Month (月覽) | Each cell shows one person’s day. Hover over a date for team totals or click a cell for details. |
| Ideas (火花與熱點) | Share ideas, assets or links. After comments and votes, send an idea to the backlog or schedule it directly. The task links back to the discussion. |

## Find a time from month view

1. Choose “月覽” and use the arrows to change months. A dot means no scheduled work. Darker blue means more hours. Orange indicates over eight hours. A lightning bolt marks urgent work and an exclamation mark flags overlapping tasks.
2. Click a cell to review tasks and unscheduled hours under “當日” (Day). Two tasks from 09:00–12:00 and 10:00–13:00 occupy four hours. The board calculates each person’s hours separately before adding them to the team total.
3. Open “本週” (Week) to compare days or “基本資料” (Profile) to check the member’s role and monthly hours. Drag the header to either edge to dock the panel or back toward the center to float it. Use “固定” (Pin) to keep the person and date in view.
4. Click an unscheduled interval to create a task. For finer adjustments choose “單日” at the bottom of the panel, then “返回月覽” to go back. An empty slot only means no task is scheduled. Check shifts and leave with the person.

To find someone directly, click the magnifying glass beside “內容組” and search by name or role. Press Enter to jump to the first match or click a result. Choosing someone else in “只看我的” shows the team without changing your identity.

## Add work on the timeline

Click an empty hour or drag across consecutive slots. Both the first and last slots count. To schedule 09:00–13:00, drag from the 09:00 slot through the 12:00–13:00 slot. Check the preview before releasing. Press Esc to cancel.

Switch between “普通工作” (Regular) and “緊急工作” (Urgent) without losing the title, date, member, hours or notes. To interrupt a booking, right-click the desired hour in day view and choose “插入急件”. Check that the name on the confirmation button matches the preview.

## Adjust your workspace

- Open “顯示設定” to adjust row density, notes, roles and weekend columns in week and two-week views. Click “＋N 項” in week view to expand one person’s row.
- Choose a full day, working hours, an automatic fit or a custom range. Working hours zooms in on 09:00–18:00. If an indicator flags work outside the range, scroll horizontally to see it.
- Click “待辦工作” to show backlog cards or drag a task toward the backlog button. “專注模式” hides navigation and the backlog until you choose “離開專注” or reload.
- Display settings, backlog visibility and the two-week layout are saved per browser and member identity. They do not sync across devices.

## Searching and locating tasks

“搜尋工作” (Search tasks) covers the whole team, even in My tasks. It finds past and future tasks still on the board. Deleted tasks and earlier versions of rescheduled tasks are unavailable. Search criteria stay on the current page and never enter shared data or change history.

- Search by task title, full notes, member name, job title, date, weekday, time slot, duration, type, status or source idea title. Search idea text and comments in Ideas.
- Selecting several members matches any of them. Date ranges include both endpoints. Status, type and text filters narrow the results further. Types use the colors of the task blocks. Filter urgent tasks by status.
- Backlog items have no date, so date filters exclude them. Find interrupted tasks by the previous assignee until someone takes over, then use the new name.
- Sort by date or member. Selecting a result highlights it while keeping other bookings visible so busy slots don’t look free. Results update as teammates submit changes.

## Notifications and highlights

- After you create, drag, resize, move a task to the backlog, pick it up, continue it on the next workday or jump from search or notifications, a rainbow glow surrounds the visible task card for about four seconds. The member name and date in week view also light up. Reduced motion keeps the glow still. The board scrolls only when needed. Inserting an urgent task highlights it first.
- Other windows keep their date, filters and scroll position. Visible changes light up in place. Follow a live alert or notification to jump to a change. During edits or drags, the board preserves work in progress and syncs afterward.
- New notifications track tasks by ID and follow them when they move. Deleted tasks have no jump link. Older text-only notices use the full description to find a unique match. Ambiguous notices remain plain text. Initialization and batches of more than 24 changes show only a summary.
- Click outside a dialog to close it. Dragging from inside to outside, using the scrollbar or clicking empty space inside leaves it open. Persistent reminders reopen drafts from accidental clicks. If the original task changed or disappeared, you can create a new task from the draft.

## Urgent tasks, handoffs and continuation

In V1.0.2 each regular task occupies one time slot. Linking multiple slots is on the [roadmap](#roadmap).

| Action | How to start | What happens |
|---|---|---|
| Insert an urgent task | Choose an assignee from the team toolbar. My tasks defaults to you. A member row, time slot or existing task supplies its member. Search by name or role, then check the name on the preview and confirmation button. | A red block appears. Only overlaps for the same person on the same day count. Adjacent slots are unaffected. |
| Interrupt tasks | Review each box in the preview. All overlapping unfinished regular tasks start checked. Uncheck any you want to keep. Completed and urgent tasks cannot be selected. | Each checked task keeps the portion before the urgent task. Everything from that point onward goes to the backlog. Tasks that haven’t started move in full. The first portion stays uncompleted. Unchecked tasks run alongside the urgent task. |
| Move to backlog manually | Choose “移到待辦” or drag the whole block to the backlog. | The entire slot moves and the completion mark clears. The card shows the previous assignee and “待續”. You cannot pick a split time. |
| Pick up a backlog task | Drag the card onto a member’s row or choose “安排時間” (Schedule). | The title, saved notes and duration carry over. You can change the assignee. Overlaps appear side by side without moving other tasks. |
| Continue next workday | Open a scheduled task and select “隔日續做”. | The original stays in place. The board opens the next workday with an unfinished copy for the same member, hours and duration. Friday, Saturday and Sunday all lead to Monday. Public holidays are ignored. Move, shorten, reassign or return the copy to the backlog as needed. |

### Three ways to schedule backlog items

- In day view, drag the card and follow the whole-hour preview. The duration stays fixed within 08:00–22:00.
- In week view or the two-week task card layout, the destination cell sets the member and date. Backlog items start at 09:00 by default, or 08:00 for a full 14-hour task. Scheduled tasks keep their original hours when moved between cells.
- “安排時間” defaults to the current identity and selected day. Change the member and time as needed. The team shares the backlog. Expand it on any date to see remaining cards.

### Friday price correction and Monday video delivery

In this simulation on the separate test board, Chen (陳柏翰) is polishing a spring product launch video on Friday from 13:00–18:00. The note reads “Project V3, awaiting client approval of the ending.” At 14:00 the team spots a wrong price in that day’s livestream promo. Chen knows the source files and gets two hours to fix it.

| When | Team action | Board result |
|---|---|---|
| Friday 14:00 | Open the main video, choose “插入急件” and enter “Correct livestream price” for 14:00–16:00. | The preview lists the main video. Leave it checked and confirm. Chen keeps 13:00–14:00 on the video, followed by a two-hour red block. |
| After confirmation | Check the backlog. | All four hours from 14:00–18:00 move to the backlog. Chen is free from 16:00–18:00. The first hour still needs manual completion. |
| Friday 14:00 | Drag the remaining work to editor Huang (黃思涵) at 14:00. | Huang is booked until 18:00 with the original notes. The backlog card disappears. Both editors can work in parallel. |
| Friday 17:00 | Only the last hour remains. The client will reply Monday. Shorten Huang’s task to end at 17:00, save, reopen and choose “隔日續做”. | Friday keeps 14:00–17:00. Monday gets a 14:00–17:00 copy with the same assignee and notes. The app copies the saved three hours without inferring that one hour remains. |
| Monday | Change the new task to 09:00–10:00. | Monday uses one hour. A teammate marks it complete after delivery. Friday’s two segments total four hours, bringing the video to five hours overall. |

If nobody picks it up on Friday, drag the backlog card straight to Monday. There’s no need to schedule it on Friday first and create a copy.

### Improvements under discussion

| Situation | Current behavior | Proposal, pending implementation |
|---|---|---|
| Someone steps away without an urgent task | A regular task can only move to the backlog in full. | Add a split action that sends only the portion after a selected hour. |
| You just typed handoff notes | Moving to the backlog or continuing next workday prompts you to save. Inserting an urgent task directly uses the last saved version. | Consider asking about unsaved changes before insertion too. |
| One hour remains and tomorrow is busy | The whole block is copied, even over existing work. Repeating the action creates more copies. | Preview the new date and editable hours before submitting. Show any existing continuation first. |
| An urgent task moves later | Only confirming a new urgent task splits work. Moving, resizing or deleting it afterward leaves the split intact. | Warn that the backlog entry remains. For an immediate mistake, use “復原” (Undo) to reverse the insertion. |

## Trying the app

- The [local board](http://127.0.0.1:4377/) defaults to this computer only. Switch identities in a second browser window to check presence, editing indicators, change notifications and conflict handling. Multiple computers must connect to the same host.
- This trial supports identity switching without login verification or HTTPS. Use it locally or in a trusted, isolated test environment. Intranet deployment is still under review.
- The everyday board and attachments live in the project’s `data` folder. The bell shows the latest 80 change summaries. Undo covers only your latest action and expires on refresh or identity change. You cannot reconstruct the entire board at an earlier time.
- The current scope is desktop only. Mobile layouts, attendance reports, complex project workflows and automatic assignment are outside the current plan. Historical lookup remains an unscheduled request.

## Team evaluation stages

| Stage | Team goal | How to check |
|---|---|---|
| 01 · Awaiting acceptance | Read time slots and notes, drag tasks, switch views and search the team schedule. | Check dragging, search, notification jumps and dialog dismissal. |
| 02 · In review | Hand off interrupted editing work and verify the original schedule and notes. | Follow the Friday handoff example above. |
| 03 · Proposed | Detect and safely resolve conflicts when two people change shifts at once. | Try two browser windows, then two computers. |
| 04 · Proposed | Trace a scheduled task back to its idea and discussion. | Convert an idea and follow the link back to the discussion. |

For each trial, record the action, expected outcome and actual result. Keep team feedback separate from automated test results.

## Roadmap

These ideas draw on the original requirements and newer design decisions. Scope and release dates remain open.

### Priorities for the next release discussion

- **Return one dialog at a time.** Closing a child dialog should restore the previous view, position and edits. Apply this gradually to task editors, idea details and notifications.
- **Link several slots to one task.** If editing stops on Friday, schedule just the remaining hour on Monday and view both records together. Splitting, handoffs and editing rules still need review.

### Original requirements under consideration

- **Planned and actual hours.** Track planned and actual start and end times, remaining work and deadlines. Consider paused and awaiting-review statuses. For a 13:00–17:00 booking, finishing at 15:00 could free two hours, while 18:00 could flag an extra hour. Keep records of cancellations.
- **Compare candidates for urgent work.** Show skills, availability, deadlines, fixed bookings and affected task counts. The requester chooses a person and decides whether to defer, reassign or keep overlaps.
- **Task details and personal dashboard.** Consider project, priority, attachments and discussions alongside a personal view of upcoming work, unfinished tasks, due dates, urgent tasks, changes and ideas. There are no current plans for a mobile version.

### Long-term extensibility

V1.0.1 makes extensibility a long-term goal. Consider external databases, APIs, Excel imports and exports and business systems. Other directions include recovery after reconnecting, roles from administrator to read-only guest, intranet or VPN restrictions and cross-team staffing. Evaluate member count, workload, historical data and concurrent users separately.

### Acceptance scenarios for future features

The goal is to carry the same scheduling workflow from a local trial to multiple teams. New data sources, collaboration methods and access controls should preserve schedules, notes and task relationships.

The local service currently stores the board in SQLite and syncs changes through version checks and event notifications. Users can switch identities without authentication. The options below have no agreed implementation or sequence.

| Area | Open question | Acceptance scenario |
|---|---|---|
| Data integration | Which fields belong to external systems? How can stable IDs match members and tasks across old and new formats? | Preview differences before importing. Repeated imports create no duplicates. Renamed members keep their schedules. |
| Shared editing | How should existing synchronization and conflict handling preserve drafts and compare changes after a disconnect? | One person edits notes offline while another reassigns the task. On reconnect, the first person sees both changes and confirms what to keep. |
| Accounts and permissions | How do accounts map to members? Who can view, edit, schedule for others or manage the roster? | A supervisor scheduling for someone else is distinguishable from the assignee. Revoked permissions prevent writes even from already open pages. |
| Network access | Should access require a designated local network or VPN? Do sign-in, reading and writing need separate rules? | Under intranet-only access, leaving the network blocks submissions even for signed-in users. Unsent edits remain recoverable. |
| Teams and scale | Should each team have its own board? What should teams share during temporary assignments? | A team borrowing an editor sees available hours. Permissions control access to other teams’ task details. Measure roster growth and concurrent editing separately. |
