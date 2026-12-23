# Actual billed cost — wallet-delta ledger (2026-12-22)

**Attribution:** this ledger is the **2026-12-22 Agent-Nuvira 3.7.3 wallet-delta leg**. The 2026-12-23 Agent-Nuvira 3.8.0 benchmark rerun did not re-measure wallet billing, so the published $0.05 vs $0.06 bill stays attributed to this 3.7.3 leg. For comparison, v3.8.0 cut T1–T7 output tokens 15.6% (71,496 → 60,329) while input tokens rose 14.1% (1,328,856 → 1,516,813).

Cost is measured from the DeepSeek wallet balance before and after each single-arm run (`GET https://api.deepseek.com/user/balance`).
The balance API shows two decimals and settles with a delay, so the balance was polled until stable for 90 seconds before each leg started.
This page shows actual billed cost only. Other cost estimates stay in the raw `results.json` files.

## Seven-task live run (T1–T7)

| Leg | Arm | Opening (USD) | Closing (USD) | Actual billed cost (USD) |
|---|---|---:|---:|---:|
| 1 | Claude Code 2.1.318 | 53.45 | 53.40 | 0.05 |
| 2 | Agent-Nuvira 3.7.3 | 53.40 | 53.34 | 0.06 |

Wallet path: **$53.45 → $53.40 → $53.34**. Total real spend: **$0.11**.

Results from this run:

| Metric | Claude Code | Agent-Nuvira |
|---|---:|---:|
| Tasks passed | 7 / 7 | 7 / 7 |
| Total wall clock | 130.4s | 286.6s |
| Median wall clock | 14.2s | 23.6s |
| Input tokens | 667,258 | 1,328,856 |
| Cached input share | 84.2% | 94.0% |
| Output tokens | 28,361 | 71,496 |
| Tool calls | 63 | 86 |
| Actual billed cost | $0.05 | $0.06 |

Notes:
- Both agents passed 7 of 7, including T7 (end-to-end multi-file feature build).
- The API closing read for Leg 1 settled to $53.40 (the dashboard briefly showed $53.41). Leg 2 started only after $53.40 was stable for 5 minutes.
- Each leg has ±$0.005 rounding because the balance API shows two decimals.
- Claude Code's T7 was run twice: the first attempt finished, but a harness grading bug stopped grading. The 49.9s cell is the rerun. The wallet delta includes both T7 attempts.
- Saved runs: `../results/runs/<task>/<arm>/` with full prompts, logs, patches and `result.json`.

## Earlier six-task wallet-delta run

| Leg | Arm | Opening (USD) | Closing (USD) | Actual billed cost (USD) |
|---|---|---:|---:|---:|
| 1 | Claude Code 2.1.318 | 53.50 | 53.48 | 0.02 |
| 2 | Agent-Nuvira 3.7.3 | 53.48 | 53.45 | 0.03 |

Results from that run:

| Metric | Claude Code | Agent-Nuvira |
|---|---:|---:|
| Tasks passed | 6 / 6 | 6 / 6 |
| Total wall clock | 71.7s | 150.9s |
| Median wall clock | 12.8s | 25.7s |
| Input tokens | 436,585 | 743,254 |
| Cached input share | 80.6% | 92.9% |
| Output tokens | 14,461 | 32,653 |
| Tool calls | 50 | 51 |
| Actual billed cost | $0.02 | $0.03 |

Notes:
- The 2-decimal balance means each leg has ±$0.005 rounding. Total real spend for both legs was $0.05.
- Saved runs: `leg1-claude/` and `leg2-nuvira/` (each has `results.json` and per-run artifacts).
- Earlier back-to-back runs (split not attributable) are in `claude-open-0.81/` and `nuvira-open-53.54/`. The account went 53.55 → 53.50 across those two runs.
