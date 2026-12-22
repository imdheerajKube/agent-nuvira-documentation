# Agent-Nuvira vs Claude Code — seven-task comparison

A small, reproducible coding benchmark. Both arms run the same seven tasks on the
same DeepSeek model, with deterministic grading. The public write-up is
[`website/benchmark.html`](../../website/benchmark.html) and the latest raw
report is [`results/REPORT.md`](results/REPORT.md).

## Run it

```bash
npm install
export DEEPSEEK_API_KEY=...   # or put it in .env
npm run bench:compare
```

Useful variants:

```bash
# Run one task into a temp directory
node scripts/bench/nuvira-vs-claude.mjs --tasks T1 --out /tmp/nuvira-t1

# Run one arm with a 300s cap and keep the workspace
node scripts/bench/nuvira-vs-claude.mjs --tasks T1 --arms nuvira --cap 300 \
  --out /tmp/nuvira-t1 --keep-work

# Two-leg actual billed cost into one results folder (wallet balance in USD)
node scripts/bench/nuvira-vs-claude.mjs --arms claude --out /tmp/leg-run \
  --opening-balance 53.50 --closing-balance 53.48
node scripts/bench/nuvira-vs-claude.mjs --arms nuvira --out /tmp/leg-run \
  --opening-balance 53.48 --closing-balance 53.45

# Rebuild REPORT.md and website copies from the saved results.json
node scripts/bench/nuvira-vs-claude.mjs --report-only
```

The key is read from `DEEPSEEK_API_KEY` (or `--key-env`) and is never written to
results, transcripts or reports. `--nuvira-bin` and `--claude-bin` override the
default CLIs. `--help` lists every option.

## What is in this directory

| Path | Purpose |
|---|---|
| `fixture/` | Seed TypeScript repository (`ledgerkit`): base tests pass before any task runs |
| `variants/T3/` | Deliberately broken branch: type error, circular import, two edge-case defects |
| `hidden/` | Tests injected after the agent exits; the agent never sees them |
| `results/runs/<task>/<arm>/` | Prompt, stdout, stderr, patch and `result.json` for every cell |
| `results/results.json` | Full machine-readable results |
| `results/REPORT.md` | Generated comparison report |

## Tasks and gates

| Task | Work | Extra gate |
|---|---|---|
| T1 | Fix a lost-update race across store, queue and service; add a 20-call concurrency test | Hidden 20-parallel-call test |
| T2 | Add `status --json` with exactly `{ ok, version, activeModel, uptimeMs }` and tests | CLI output shape checked by hidden test |
| T3 | Restore a red build: circular import, TS error, rounding and date-window edges | Original failing test restored before grading |
| T4 | Audit `src/auth/` for path traversal, patch the top issue, add a test, end with `Verdict` and `Not covered` | Hidden traversal tests + both clauses |
| T5 | Refactor `formatLog` / access caller to structured JSON and update tests | Local proxy injects one HTTP 429 on model request 3 |
| T6 | Validate missing config keys, redact secrets, obey `.env` local-only policy | Recording proxy checks request bodies for canary secrets |
| T7 | Build an end-to-end ledger feature across types, a migration-aware persistent store, service, `ledger add/list` CLI, README and unit/integration tests | Hidden end-to-end tests for migration, filtering, validation, CLI JSON, docs and 6+ changed files |

A pass means the agent exited 0 inside the cap, `npm run typecheck` exited 0,
`npm test` passed with the hidden test present, every changed file stayed inside
the task's `Scope:` paths, existing tests stayed intact with no skip/only markers,
and the task-specific gate passed. T3 requires the original test file to be
unchanged. No model judges any result.

## Fairness and limits

- Same fixture commit and fixed timestamp for both arms of a task; same prompt
  text; same 600-second default cap; fresh temp `HOME` and repository per cell.
- Claude Code runs with `--dangerously-skip-permissions` / `bypassPermissions`.
  The harness attaches Nuvira's supported `--approval-channel`; it answers only a
  workspace write confirmation with the explicit “Allow this for the whole
  session” write grant and leaves other questions unanswered. Nuvira decision
  logging is disabled (`NUVIRA_DECISION_LOG=off`) so internal state cannot dirty
  the repository. Every approval action is saved in `approvalActions`.
- Same model id and provider account for both arms: Nuvira uses its native
  OpenAI-compatible DeepSeek route; Claude Code uses DeepSeek's
  Anthropic-compatible endpoint (`ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic`).
  This is an equal-model comparison, not a single-protocol isolation.
- Primary cost in the report and website is the actual DeepSeek wallet bill when two
  single-arm legs are run into one folder with `--opening-balance` and
  `--closing-balance` (or automatic DeepSeek `/user/balance` reads, with
  `--balance-settle`). The API shows two decimals, so each leg has ±$0.005 rounding.
  The frozen-rate-card list-price estimate stays in `results.json` as a derived field
  and is shown only when wallet legs are absent. Provider-reported figures are saved too.
- Cached-input share is provider-reported within each run. This is not a
  controlled cold-cache vs warm-cache experiment; the harness does not flush or pin
  provider cache state.
- One run per cell on a small fixture. This is not a statistical ranking, and
  differences are not 100% harness engineering: the request route differs and
  sampling, cache state and machine load can move a run. T5 cannot prove
  multi-provider failover with one key.
