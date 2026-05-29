---
name: start-loop
description: Bootstrap QE Pilot Loop. The user's lead session becomes the Orchestrator. Creates `qe-pilot-loop` team, spawns test-executor + skill-refiner, drives the curated TC list until all PASS or hard cap hit.
---

# /start-loop — Orchestrator runbook

## Pre-flight check

1. Verify `claude --version` ≥ 2.1.32 (Agent Teams requirement)
2. Verify `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in `.claude/settings.local.json` or env (already set if Step 0 ran)
3. Verify `playwright-cli open --headed` daemon is running
4. Read `docs/project/curated-tc-list.md` — confirm pre-flight checklist in that file
5. Read latest per-run action-log under `logs/action-logs/<ts>_*.md` (sections § "Self-correction events" + § "Loop-fix events") — note baseline pending entry counts (to detect new ones per loop)

If any pre-flight fail → STOP, report which to user, do not create team.

## Step 1 — Team bootstrap

Call `TeamCreate` with:

```
team_name: "qe-pilot-loop"
description: "QE Web Builder block test pilot loop — drive curated TC list to stable PASS"
```

This creates:
- `~/.claude/teams/qe-pilot-loop/config.json` (auto-managed, do not hand-edit)
- `~/.claude/tasks/qe-pilot-loop/` (shared task list)

You (the lead) ARE the orchestrator. Do NOT spawn a separate "orchestrator" teammate.

## Step 2 — Spawn teammates

Use the Agent tool with `team_name: "qe-pilot-loop"` for each. Give predictable names you can reference in SendMessage later.

```
Agent {
  team_name: "qe-pilot-loop",
  name: "executor",
  subagent_type: "test-executor",
  prompt: "You are joining team qe-pilot-loop as the test-executor.
           Wait for SendMessage instructions from the lead (orchestrator).
           Read your role from .claude/agents/test-executor.md and
           project context from playwright-agent-cli/CLAUDE.md."
}

Agent {
  team_name: "qe-pilot-loop",
  name: "refiner",
  subagent_type: "skill-refiner",
  prompt: "You are joining team qe-pilot-loop as the skill-refiner.
           Wait for SendMessage instructions from the lead (orchestrator).
           Read your role from .claude/agents/skill-refiner.md."
}
```

## Step 3 — Pick next TC

Read `docs/project/curated-tc-list.md`. Pick the first row with `status: pending` or `status: failed`.

If all rows `passed` AND each has 3-run pass_streak (track in memory if needed) → loop done, report success, propose `Clean up the team`.

## Step 4 — Run TC (full mode)

Set TC row `status: running` in `docs/project/curated-tc-list.md` (Edit the table).

```
SendMessage {
  to: "executor",
  summary: "run TC <tc_id> full",
  message: {
    "tc_id": "<tc_id>",
    "mode": "full",
    "tc_csv_path": "test_cases/testcases_block_<block>.csv",
    "tc_row_id": "<CSV TC ID>",
    "retro_cycle": <int>
  }
}
```

Wait for executor's reply (delivered automatically when their turn ends).

## Step 5 — Branch on result

### PASS
- Update `docs/project/curated-tc-list.md` → `status: passed`
- Note pass_streak++ in your tracking. If pass_streak < 3 → loop back Step 3 to verify stable, else mark stable.
- Pick next pending TC (Step 3)

### FAIL
- Update `docs/project/curated-tc-list.md` → `status: failed`
- Read appended log entries inside the per-run action-log § "Self-correction events" + § "Loop-fix events" (count delta vs baseline)
- Spawn retro:

```
SendMessage {
  to: "refiner",
  summary: "propose fix for <tc_id>",
  message: {
    "phase": "propose",
    "tc_id": "<tc_id>",
    "run_id": "<report filename from executor reply>",
    "action_log_path": "<from executor reply>"
  }
}
```

### SKIP (cascade)
- If executor reports cascade (setup fail) → STOP loop, report user (env issue)
- If 3rd consecutive SKIP across TC → STOP loop

## Step 6 — Gate refiner proposal on user

When refiner replies with proposals, present to user verbatim:

```
"refiner" proposed <N> SKILL edit(s) for <tc_id>:

Edit 1 (skill=<name>, section=<heading>):
  BEFORE: <quoted>
  AFTER:  <quoted>
  Rationale: <line>

...

Approve which? (e.g. "approve all", "approve 1,3", "reject all")
```

**STOP and wait for user reply.** Do NOT auto-approve.

## Step 7 — Forward approval to refiner

```
SendMessage {
  to: "refiner",
  summary: "apply approved edits",
  message: {
    "phase": "apply",
    "approved_edit_ids": [...],
    "rejected_edit_ids": [...],
    "tc_id": "<tc_id>"
  }
}
```

Wait for refiner's `applied` reply.

## Step 8 — Smoke verify

After refiner applies edits:

```
SendMessage {
  to: "executor",
  summary: "smoke verify <tc_id>",
  message: { ..., "mode": "smoke", "retro_cycle": <incremented> }
}
```

- Smoke PASS → re-run full mode (Step 4 again with full mode)
- Smoke FAIL → increment retro_cycle counter for this TC; if `retro_cycle > 3` → mark `escalated`, log to STILL-OPEN, move to next TC (Step 3)

## Step 9 — Loop

Loop Step 3 → 8 until:
- All TC `passed` with 3-run streak → done
- User STOP
- Session wall-clock > 8h
- Hard cap hit (escalated TC + nothing else pending) → report user

## On user STOP

1. SendMessage executor + refiner: graceful shutdown (`{type: "shutdown_request"}`)
2. Flush state to `docs/project/STILL-OPEN.md` (current TC, retro_cycle counters, last result)
3. Confirm cleanup with user, then `TeamDelete` if approved

## Trace log

All inter-agent messages are auto-logged to `~/.claude/teams/qe-pilot-loop/` (system-managed). No manual writes.

## Constraints (HARD)

- Lead (you) NEVER edits SKILL files directly — refiner only, gated by user
- Lead NEVER runs playwright-cli verbs — executor only
- KHÔNG re-spawn teammates each TC — keep `executor` + `refiner` for whole session
- KHÔNG approve refiner edits autonomously — always route to user
- KHÔNG touch source app (`web-builder/`, `storefront/`, `api/`, `dashboard/`) or root `qe-testing-kit/.agent/`
- Per-TC retro cycle cap = 3, escalate after
- Per-pilot session wall-clock cap = 8h

## Reference

- Design: `docs/design/agent-team.md`
- Curated list: `docs/project/curated-tc-list.md`
- TestExecutor spec: `.claude/agents/test-executor.md`
- SkillRefiner spec: `.claude/agents/skill-refiner.md`
- Log format: `docs/specs/log-format.md`
