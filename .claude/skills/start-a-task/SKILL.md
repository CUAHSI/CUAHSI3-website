---
name: start-a-task
description: "Starting a task the requester names (a roadmap task or a new one): a clean tree, the branch cut from the up-to-date main, the plan stated before any change, and the log file for a code branch."
---

<!-- Moved verbatim from docs/procedures.md ("Start a task") on 5 December 2026, org issue 125. -->

**Start a task.** The requester names a roadmap task or describes a new one. Confirm the tree
is clean. `git fetch origin`, then `git switch -c task/short-name origin/main` (`content/short-name` if it changes content).
Before changing anything, state the plan: files you expect to touch, how you will
check the result, what will need human eyes. For roadmap tasks 3 and 4, and for any code task
a requester other than Jordan asks for, wait for Jordan to approve the plan. On a branch that changes code, create your branch's log file (`agent/log/<YYMMDD>-<branch with / as ->.md`) with a `start` line
whose detail begins `by: <requester's full name>;`
