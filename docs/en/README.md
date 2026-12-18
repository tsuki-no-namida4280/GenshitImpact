# GenShit-Impact

[繁體中文](../../README.md) · [简体中文](../../docs/zh-CN/README.md) · **English**

GenShit-Impact is a desktop web app for small video production teams. Directors, camera operators, editors and designers share a schedule so they can see who’s available, find unfinished tasks and arrange handoffs when urgent work comes in. Originally designed for teams of 10 or fewer, a board now supports up to 30 members.

## [Changelog](CHANGELOG.md)

**V1.0.1 · 2026-12-18**　Try the separate test board, keep multiple drafts and move editors out of the way. Scrolling now speeds up as you drag tasks across rows.

[User guide and roadmap](GUIDE.md)

## What you can do

- **Schedule work.** Switch between day, week and two-week views. Click an empty slot in day view to create a task. Drag it to change its time or assignee. Check it off when it’s done.
- **Fit in urgent tasks.** Preview overlaps and choose which tasks to interrupt. The remaining hours and notes go to the backlog for you or a teammate to pick up.
- **Track changes.** Select “只看我的” (My tasks) to focus on your schedule, search the whole team’s work or jump from a notification to a changed task. Anyone can edit the schedule without individual approvals.
- **Share ideas.** In “火花與熱點” (Ideas), share materials, comment and vote. You can still open the original discussion after turning an idea into a backlog item or scheduling it.

## Start on Windows

Install Node.js 24 or later. Double-click a launcher below in the project root. When finished, double-click the corresponding file beginning with `停止` (Stop).

| Purpose | Launcher | Local board | Data folder |
|---|---|---|---|
| Daily scheduling | `啟動 GenShit-Impact.cmd` | [Open board](http://127.0.0.1:4377/) | `data/` |
| Testing | `啟動 Codex 測試.cmd` | [Open test board](http://127.0.0.1:4378/) | `data-test/` |

Look for the orange “Codex 測試” label on the test board. Each board stores its own data. If you click outside an editor by mistake, return to the same board in the same browser to resume your draft.

Anyone can switch member identities without signing in. Use the app only on your computer or in a trusted, isolated test environment.
