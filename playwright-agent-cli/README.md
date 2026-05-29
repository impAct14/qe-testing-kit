# playwright-agent-cli-qe

## Purpose

QE wrapper around [Microsoft Playwright Agent CLI](https://playwright.dev/agent-cli/introduction). This folder contains only QE-specific glue code. It does NOT re-implement anything that `@playwright/cli` already provides natively.

## What this folder contains

- `src/csv-parser.ts` — Parse QE test case CSVs into typed `TestCase[]` objects.
- `src/toml-reporter.ts` — Write TOML execution reports matching the `test_reports/` schema. Supports optional session-level meta fields for model tiering benchmark (Topic 4): `timestamp_start`, `timestamp_end`, `total_duration_ms`, `ai_client`, `ai_model`, `ai_effort`, `ai_provider`, `prompt_tokens`, `completion_tokens`, `total_tokens`. All optional — undefined fields are skipped (backward compatible with older reports).

  Example `[info]` block (all fields present):

  ```toml
  [info]
  block_name = "Divider"
  timestamp_start = "2026-05-22T09:00:00.000Z"
  timestamp_end = "2026-05-22T09:18:42.512Z"
  total_duration_ms = 1122512
  timestamp = "2026-05-22T09:18:42+07:00"
  status = "PASS"
  ai_client = "Claude Code"
  ai_model = "claude-opus-4-7"
  ai_effort = "xhigh"
  ai_provider = "Anthropic"
  prompt_tokens = 124500
  completion_tokens = 18230
  total_tokens = 142730
  ```

  Benchmark against another model:

  ```bash
  AI_MODEL="claude-sonnet-4-6" AI_EFFORT="medium" npm run tc:divider
  AI_MODEL="gemini-2.5-pro" AI_PROVIDER="Google" npm run tc:divider
  ```
- `src/smoke.ts` — Offline smoke test that validates the QE glue (no browser, no daemon needed).

## What this folder does NOT contain

- Daemon / persistent browser management — provided by `@playwright/cli` (`playwright-cli start`)
- HTTP cmd client — provided by `@playwright/cli` (`playwright-cli cmd`)
- A11y snapshot summarizer — provided by `@playwright/cli` (`playwright-cli snapshot`)

Custom SKILLs at `../.agent/skills/` will invoke MS CLI verbs when needed.

## Setup

```bash
cp .env.example .env
# Fill in TEST_BUILDER_URL, TEST_EMAIL, TEST_PASSWORD, TEST_SF_URL

npm install
npm run smoke
```

`SMOKE PASS` confirms the QE glue (CSV parser + TOML reporter) works offline.

## Reference

- Old POC (read-only): `../poc-playwright-cli/` — deprecated, kept as implementation reference.
- MS Playwright Agent CLI docs: https://playwright.dev/agent-cli/introduction
