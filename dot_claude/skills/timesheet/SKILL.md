---
name: timesheet
description: Summarize what you worked on in your Claude Code sessions, open and archived, over the last 14 days, grouped by day. Use when the user asks for a timesheet, weekly summary, or wants to recall what they worked on this week.
disable-model-invocation: true
---

Every Claude Code session, archived or not, keeps its transcript in `~/.claude/projects`. Build a digest
of the work sessions from the last 14 days:

`node "$HOME/.claude/skills/timesheet/digest.mjs" 14`

It only keeps sessions started in `~/Dev/tecnar` or `~/Dev/playgrounds`. Its output has one block per
session and day, headed `### <date> (<weekday>) | <session title> | <folder> [<branch>]`, followed by
the user's prompts that day (`- `) and Claude's last answer that day (`> `). Read all of it before writing.

Then:

1. Group the work by date. The date and weekday come from the digest — use them as-is, do not recompute the weekday.
2. If a date falls on a Saturday or Sunday, merge that work into the following Monday.
3. For each weekday, find the most meaningful work done. What would you tell a colleague you worked on
   that day? Prioritize R&D-flavored work: new algorithms, designs, investigations, new features with
   domain depth. Skip bug fixes, releases and routine maintenance — only mention meaningful work. A topic
   that spans several days goes on each day it moved forward.
4. Keep it terse. Each item is a short noun phrase of 2 to 6 words naming the topic, not what was done
   to it, with no parentheses or lists of details. At most two items per product, separated by `; `,
   and at most four products per day.
5. Prefix each line with its product name. Name the product from what the session worked on, not from
   its folder: a session started in one repo often changes another (e.g. the hub from rtw-prodatalog).
   Work that spans products, like cloud infrastructure, gets its own name (e.g. Cloud).
6. Sort days oldest first.
7. Write the output to `~/Timesheets/<today-date>.md` using the Write tool, where `<today-date>` is today's date in `yyyy-mm-dd` format.
8. Open the file with `notepad ~/Timesheets/<today-date>.md`.

Output format per day:

```markdown
## Mon, May 4

Reporting: KPI endpoint optimization
Scheduler: Debug mode configuration from database; retry policy rework
Toolkit: Architecture testing framework
```
