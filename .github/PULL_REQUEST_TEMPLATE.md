<!--
Write this for a teammate who has never worked on this part of the Todoist CLI.
Explain it the way you would if they sat next to you: plain words, short
sentences, and any project term explained the first time you use it.

The diff already shows how the code changed, so don't repeat it. In TL;DR, Why
and What changes, don't name files, functions, types or modules. Explain why the
PR exists and what changes in behavior: what the commands, their flags, their
output and their errors do for the people, scripts and agents that run them.
Commands, flags and JSON fields are what users see, so name them when they help.
A refactor may name the symbol it moves or renames when that is the point of the PR.

If the description doesn't fit on one screen, cut it or link to the issue.
Omit sections that don't apply, with their headings and placeholders.
Remove all instructional HTML comments from the final PR description.
-->

<!--
The PR title becomes the commit message and drives the release: feat, fix and
perf release, `!` marks a breaking change, and docs, chore, ci, refactor and test
don't. See CONTRIBUTING.md.
-->

## ⚡ TL;DR

<!-- One or two sentences a reviewer can read in a few seconds. Don't repeat them in Why. -->

## 🤔 Why

<!--
What problem does this solve, or which feature is it part of? What happens today
without it? Ground it in the issue, the request or a measurement; don't invent a
problem. If a number helps, show it, and say how you measured it.
-->

## 🛠 What changes

<!--
Describe what changes in behavior, not in the code. A before/after run of the
command, in pretty and `--json` output where both change, often says more than
paragraphs. For a change to a flow, use a before/after Mermaid diagram.

Add only if relevant, one sentence each: a trade-off, a known gap, and whether
it breaks anything scripts or agents rely on (a flag, an output field, an exit code).

If the PR is part of a stack, describe only what it adds on top of the PR below it.
-->

## 🔗 Reference

<!-- Closes #..., related issues and PRs. -->

## 🧪 Test plan

<!--
Steps a reviewer can run, after `npm run build`, on a test account. Name the
command and what to check in its output. Don't list `npm run verify` or other
local checks; CI runs them.

Add a "Not verified" line for anything you couldn't check, such as the real
Todoist API or output in a real terminal. If manual testing doesn't apply, say
why in one line, e.g. "Not applicable: tests only; green CI is enough."

Example:
1. Run `node dist/index.js task add "Buy milk" --due tomorrow --json`.
    - [ ] The output is the created task, with `due.date` set to tomorrow.
2. Run `node dist/index.js today`.
    - [ ] The new task is listed.
-->
