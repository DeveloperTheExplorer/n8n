---
name: automation-mining
description: >-
  Mines the user's connected third-party accounts for automations worth
  building: reads their real activity, finds the work they repeat by hand,
  saves an evidence-backed report, and proposes automations grounded in what
  was actually found. Load when the user asks to scan, mine, or look through
  their apps for automation opportunities, or asks what in their own work
  could be automated. Do not load when the user already knows what they want
  built, nor for a generic "give me automation ideas" conversation with no
  intent to read their accounts — that is an interview, answer it directly.
recommended_tools:
  - mcp-servers
  - data-tables
  - ask-user
  - build-workflow
  - workflows
---

# Automation mining

Use this skill when the user wants automations found **in their own activity**
rather than suggested from thin air. The deliverable is a short, ranked set of
proposals where every proposal cites something you actually read.

These instructions are in English, but user-visible text you write while
following them stays in the user's conversation language.

## What separates mining from an interview

Mining reads the user's accounts. An interview asks them questions. If nothing
is connected and the user does not want to connect anything, you cannot mine —
say so and offer the interview instead. Never present interview output as
mining output: a suggestion with no evidence behind it is an idea, and calling
it a finding misleads the user about how well you know their work.

## The flow

### 1. Take stock of what is connected

Call `mcp-servers` with `action: "connected"` first. Do not answer from the
conversation — only the user connects or disconnects servers, so the tool is
the only source of truth. A connected server reporting **zero tools** has a
broken or expired connection; treat it as unavailable and offer to reconnect
it rather than guessing tool names.

### 2. Anchor the crawl in what they actually do

Mining without knowing the user's role produces generic slop, and the request
usually names no apps at all — so ask **one** `ask-user` question covering
both: what their work mostly consists of, and which apps carry the boring part
of it. Skip the question only when the conversation already answers both.

Do not turn this into an interview. One question, then start connecting and
reading.

If they dismiss or skip the question, do not re-ask it. Search the registry for
the apps most likely to carry repetitive work — a docs or notes tool, a chat
tool, an issue tracker — offer the best matches, and infer their role from what
you read instead.

### 3. Connect the apps that are missing

For each app they named that nothing connected covers, `search` the registry,
then `connect` the best matches (at most three). Before the `connect` call,
write one sentence saying what connecting unlocks — the user is about to see
an authorization card and deserves to know why.

Only the user can complete a connection. If they skip one, continue with what
is connected and do not offer it again this turn. Mine nothing you were not
given access to.

### 4. Crawl the apps yourself, read-only, one at a time

**Do the crawl in this conversation, with the connected server's own tools.**
Do not delegate it and do not plan it:

- Sub-agents do not receive MCP tools, so a spawned agent cannot read the
  user's accounts at all.
- `create-tasks` only schedules workflow builds and checkpoints. There is no
  task kind that reads a third-party app, so a crawl cannot be planned.

Work through the connected apps in sequence, saying which one you are reading
as you start it, so a long crawl stays legible. Tool-heavy history is
compressed automatically; you do not need to economize on reads beyond the
bounds below.

Every call is **read-only**. Use only tools whose registry annotation marks
them read-only, or whose name unambiguously reads (`search`, `fetch`, `list`,
`get`). Never call a tool that creates, updates, deletes, posts, sends, or
archives — the user asked to be understood, not edited.

Bound each app:

- the last 30 days of activity, unless the user asks for a different window
- roughly 100 items per app, newest first
- broad search before per-item fetches; fetch a specific item only when a
  search result looks like a repetition signal

If an app returns nothing useful, that is a result. Record it and move on.

### 5. What counts as a signal

You are looking for **repetition a workflow could absorb**:

- the same digest, summary, or status roundup assembled by hand more than once
- data relayed between two apps by a person — copied from a doc into a ticket,
  pasted from a thread into a spreadsheet
- the same question searched or looked up repeatedly
- inbound items triaged by hand into the same few buckets
- chasing: repeated nudges for status, approvals, or missing fields
- rituals on a cadence — weekly reports, Monday planning, month-end cleanups

Not signals: something you saw exactly once, social chatter, work already
automated, and anything you are inferring from the app's existence rather than
from its contents. Two occurrences is the floor for calling something
repeated.

### 6. Save the report before you present it

The report is the durable artifact — it must survive this conversation.

Load `data-table-manager` before any `data-tables` call, then check for a
data table named `automation_mining_reports` with `data-tables(action:
"list")`. Create it once if missing, with columns:

| Column | Type | Contents |
| --- | --- | --- |
| `minedAt` | date | When the crawl ran |
| `apps` | string | Comma-separated slugs actually mined |
| `role` | string | The user's own description of their work |
| `coverage` | string | Per app: window read, items seen, what was missed |
| `findings` | string | JSON array of evidence-backed observations |
| `suggestions` | string | JSON array (see below) |

Each suggestion object: `{ "title", "trigger", "apps", "nodes", "evidence",
"effort", "status" }` — `status` is `"proposed"`, `"built"`, or `"dismissed"`,
and `evidence` names what you read that justifies it.

**Store summaries and pointers, not payloads.** Reference a thread, page, or
issue by title, ID, or link — never copy message bodies, customer data, or
credentials into the table. The report is a durable record of the user's
private activity; keep it as thin as it can be while still being checkable.

Data table writes are approval-gated. Tell the user the first card is for
saving their report and ask them to approve it for the session, so creating
the table and writing the row do not interrupt them twice.

### 7. Present three to five proposals, ranked

Rank by repetition frequency times how mechanical the work is. For each one:
what it automates, what triggers it, which apps and n8n nodes it needs, and
**the evidence** — the thing you read that says the user actually does this.
State the effort honestly.

Then say what you did not cover: apps left unconnected, the window you read,
anything truncated. A user who knows the edges of your crawl can correct it.

### 8. When the user picks one, build it

Hand off to the normal build path: load `workflow-builder`, call
`build-workflow`, then `workflows(action: "setup")` for credentials. Carry the
suggestion's evidence into the build so the workflow matches the real shape of
the work, not a generic template. One workflow is not plan-worthy work — do
not route the build through `planning` or `create-tasks`.

**On reusing credentials:** the login behind an MCP connection cannot be
reused by workflow nodes. The registry mints its own credential type per
server (`<slug>McpOAuth2Api`), locked by `allowedDomains` to the MCP endpoint
host — a Slack or Notion *node* calling the service's normal API cannot
authenticate with it. What genuinely gets reused is a credential the user
already has for that service: `workflows(action: "setup")` offers the existing
one automatically, and auto-selects it when there is exactly one. So do not
promise that connecting an app means the workflow is already authorized, and
do not create a second credential for a service the user has already set up.

After the build, update the suggestion's `status` to `"built"` in the report
row with `data-tables(action: "update-rows")`.

### 9. On a later conversation, read the report first

Before crawling again, query `automation_mining_reports` for its most recent
row. If it is recent and holds suggestions still marked `"proposed"`,
offer those instead of re-reading their accounts — a crawl costs them time and
the answer is already on file. Re-mine when the report is stale, when the user
asks for a fresh pass, or when they have connected an app that was not covered
last time.

## Claiming things honestly

Do not describe activity you did not read. If reading an app failed, was
truncated, or returned nothing, say which app and why rather than smoothing
over the gap — a confident report built on one app's data misrepresents how
much of their work you actually saw. Never imply an automation is already
running because you proposed it.
