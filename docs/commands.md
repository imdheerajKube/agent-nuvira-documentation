# Commands of Agent-Nuvira

A complete command reference for the **`nuvira`** CLI (binary name `nuvira`, also installed as
`agent-nuvira`). Every entry is written the same way:

> **Machine-checked surface:** every command/subcommand/flag in this doc's
> scope is cross-checked against the live CLI in
> [COMMANDS_SURFACE.md](reference/commands-surface.md) — regenerated from the command
> tree by `npm run docs:commands` and drift-guarded in CI. If this curated doc
> and the generated surface ever disagree, the surface is authoritative for
> what EXISTS and this doc stays authoritative for HOW to use it.

1. **Objective** — what task you are trying to accomplish (plain English).
2. **Command** — the exact CLI invocation.
3. **Example** — a concrete, copy-pasteable usage.

The document is grouped by objective (service lifecycle, messaging, configuration, …) so
you can look up "what do I run to do X" instead of remembering command names. The final
section explains how Agent-Nuvira itself can drive these commands from a plain-English
chat/execute request.

> **Naming:** `nuvira` and `agent-nuvira` are the same CLI (the npm binary name). All examples
> below use `nuvira`; on the global install use `agent-nuvira`.

---

## 0. Quick start — the 15 commands you will use most

| Objective | Command |
|---|---|
| Chat with the agent | `nuvira chat "fix the failing test"` |
| Run a multi-agent pipeline on a goal | `nuvira execute "add login to the API"` |
| Start the gateway (WhatsApp/Telegram/…) | `nuvira gateway start` |
| Stop the gateway | `nuvira gateway stop` |
| Gateway status | `nuvira gateway status` |
| Send a message to a channel | `nuvira gateway send ops "nightly build done"` |
| Start the web dashboard | `nuvira dashboard` |
| Stop the web dashboard | `nuvira dashboard stop` |
| Start/stop the external OmniRoute gateway | `nuvira omniroute start` · `nuvira omniroute stop` · `nuvira omniroute status` |
| Check everything is configured | `nuvira doctor` |
| Pair WhatsApp (QR) | `nuvira whatsapp pair` |
| WhatsApp bridge status | `nuvira whatsapp status` |
| Allow a number to trigger the agent | `nuvira config gateway allow whatsapp user 919876543210` |
| Add a send-by-name WhatsApp contact | `nuvira whatsapp contact add Alex 919876543210` |
| List/switch AI models | `nuvira models` · `nuvira model switch` |
| Open the website (capabilities/docs) | `nuvira website` |
| Wrap Claude Code (or any agent) and seal what it did | `nuvira wrap claude --task "…"` |
| See what changed / debug | `nuvira stats` · `nuvira trace list` · `nuvira admin policy` |

### First run — expect it to be slow, and expect the model list to be incomplete

**This is normal, not a fault.** On a fresh install Nuvira does not know what your
keys can actually reach. It discovers it by *probing* providers and recording what
the live APIs will really serve, then hardening that into an availability + routing
matrix. Until that first sweep finishes:

- the **Models page and `nuvira models` list are incomplete** (models are shown as
  unverified, or missing entirely);
- **routing falls back** to a conservative choice, so the first requests can be
  slower or land on a less-preferred model;
- a provider that answers `403`/`429` is recorded as **blocked**, and Nuvira stops
  routing to it until you clear it.

Afterwards the registry **updates itself from real usage** — you should not have to
maintain it. Two commands are the escape hatch when you do not want to wait:

```bash
nuvira models refresh          # force a probe now instead of waiting for the sweep
nuvira models status           # show what is verified, stale, or blocked
nuvira models excluded         # show what routing is skipping, and WHY
```

> The first run is also when `nuvira doctor` is most useful — it reports exactly
> which providers are configured and which are missing a key, and it lists the
> optional system tools (FFmpeg, Chromium/Playwright, Ollama, a narrator, Poppler)
> with the command that installs each one on your OS. `nuvira doctor --fix` offers
> to install the missing ones. See [DEPENDENCIES.md](dependencies.md).

---

## 1. Service lifecycle — start & stop the gateway and dashboard

### 1.1 Start the gateway

- **Objective:** Run the multi-channel gateway so the agent answers messages on
  WhatsApp, Telegram, Discord, Slack, Email, Signal, and more.
- **Command:** `nuvira gateway start [--port <n>] [--host <host>] [--no-events]`
- **Examples:**
  ```bash
  nuvira gateway start                        # run all configured adapters (Ctrl-C stops)
  nuvira gateway start --port 9090            # webhook receiver on port 9090 instead of 8787
  nuvira gateway start --no-events            # do not stream board events to channels
  ```

### 1.2 Stop the gateway

- **Objective:** Gracefully stop a running gateway — from any terminal, not just the one
  that started it.
- **Command:** `nuvira gateway stop [--port <n>]`
- **Examples:**
  ```bash
  nuvira gateway stop              # SIGTERM the running gateway (default port 8787)
  nuvira gateway stop --port 9090  # stop the gateway bound to port 9090
  ```

### 1.3 Start the web dashboard

- **Objective:** Launch the web UI (Agent Hub, Channels, Tasks, Chat, Gateway ops, Admin).
- **Command:** `nuvira dashboard [-p, --port <n>] [--host <host>] [--no-open] [--build] [--force]`
- **Examples:**
  ```bash
  nuvira dashboard                      # start on port 3030 and open the browser
  nuvira dashboard --no-open            # start without opening a browser tab
  nuvira dashboard --port 8080          # serve on port 8080
  nuvira dashboard --force              # detect and restart a stale dashboard on the port
  ```

### 1.4 Stop the web dashboard

- **Objective:** Gracefully stop a running dashboard — from any terminal.
- **Command:** `nuvira dashboard stop [-p, --port <n>]`
- **Examples:**
  ```bash
  nuvira dashboard stop          # SIGTERM the running dashboard (default port 3030)
  nuvira dashboard stop --port 8080
  ```
- **Aliases the agent understands:** "stop dashboard", "kill dashboard", "bounce
  dashboard", "shut down the dashboard" → all map to `nuvira dashboard stop`.

### 1.5 Start / stop the OmniRoute gateway

- **Objective:** Run (or stop) the **external** OmniRoute AI gateway — a separate local process
  on port 20128 that multiplexes many upstream providers behind one OpenAI-compatible endpoint.
  Agent-nuvira does not embed it: the provider row decides whether nuvira *routes* to it, these
  commands control whether the gateway itself is up.
- **Command:** `nuvira omniroute start | stop | status`
- **Examples:**
  ```bash
  nuvira omniroute status   # probe http://127.0.0.1:20128/v1 (a 401 still counts as running)
  nuvira omniroute start    # launch it in the background and wait until it answers
  nuvira omniroute stop     # SIGTERM the running gateway
  ```
- **Dashboard:** Admin → **External gateway: OmniRoute** shows reachability (✅ reachable /
  ⚠️ process up, not answering / ❌ not running) with **Start**, **Stop** and **Recheck** buttons.
  Start/stop require `gateway.manage` (admin or operator); the status read is available to any
  signed-in session.

---

### Workspace process control — stop a dev server without `kill -9`

**Objective:** see what dev servers / test runners are running and stop the right one cleanly,
instead of guessing a pid and killing it.

**Command:**

```bash
nuvira workspace process list                            # pid + command, or --json
nuvira workspace process stop --port 5173                # resolve the owner, SIGTERM, verify exit
nuvira workspace process stop --pid 4412                 # same, by pid
nuvira workspace process stop --port 5173 --grace 5000   # longer grace window
```

**Example:** a Vite server is still holding port 5173 after a crashed run:

```bash
nuvira workspace process list
nuvira workspace process stop --port 5173
```

The stop is SIGTERM first, then the class-appropriate grace window, then SIGKILL only if the
process is still alive — and the result says which happened. A stop that needed SIGKILL is
reported as **forced**, not as a clean shutdown.

---

## 2. Messaging channels — WhatsApp, Telegram, and friends

### 2.1 Gateway status & reachable channels

- **Objective:** See which platforms are configured and which channels are reachable.
- **Command:** `nuvira gateway status`
- **Example:**
  ```bash
  nuvira gateway status
  # ✅ WhatsApp (Baileys bridge — paired)
  # 📇 Reachable channels: ✅ WhatsApp 91***@s.whatsapp.net (family)
  ```

### 2.2 Send a message to a channel

- **Objective:** Send a one-shot message to an alias or a `platform:channelId` target.
- **Command:** `nuvira gateway send <target> <text>`
- **Examples:**
  ```bash
  nuvira gateway send ops "nightly build done"                     # by alias
  nuvira gateway send telegram:123456789 "hello from the CLI"      # by platform:id
  nuvira gateway send whatsapp:Alex "your report is ready"         # by send-by-name contact
  nuvira gateway send whatsapp:+919876543210 "hi"                  # by number
  ```

### 2.3 Send a media file

- **Objective:** Send an image/video/audio/document to a channel (WhatsApp/Telegram/Discord).
- **Command:** `nuvira gateway send-media <target> <file> [--caption <text>]`
- **Examples:**
  ```bash
  nuvira gateway send-media ops ./screenshot.png --caption "new build"
  nuvira gateway send-media whatsapp:Alex ./report.pdf
  ```

### 2.4 Channel aliases

- **Objective:** Give a channel a friendly name so `nuvira gateway send <alias>` works.
- **Command:** `nuvira gateway alias add <alias> <platform> <channelId>` · `nuvira gateway alias remove <alias>`
- **Examples:**
  ```bash
  nuvira gateway alias add ops slack C0123
  nuvira gateway alias add support telegram 123456789
  nuvira gateway alias remove ops
  ```

### 2.5 Configure a platform transport (Telegram, Discord, Matrix, …)

- **Objective:** Set the API token / env vars a platform needs, written to `~/.nuvira/.env`.
- **Command:** `nuvira config gateway set <platform> [--set VAR=value ...]` · `nuvira config gateway list` · `nuvira config gateway remove <platform>`
- **Examples:**
  ```bash
  nuvira config gateway list                                        # every transport + env status
  nuvira config gateway set telegram                                # interactive wizard
  nuvira config gateway set telegram --set NUVIRA_TELEGRAM_TOKEN=123456789:AAH…
  nuvira config gateway remove telegram --yes
  ```

### 2.6 WhatsApp bridge — pair a personal number (Baileys, no paid API)

- **Objective:** Pair your own WhatsApp number so the gateway can read/write messages.
- **Command:** `nuvira whatsapp pair [--phone <number>] [--timeout <seconds>]`
- **Examples:**
  ```bash
  nuvira whatsapp pair                     # scan the QR with WhatsApp → Linked devices
  nuvira whatsapp pair --phone 919876543210   # enter the 8-char code on the phone instead
  nuvira whatsapp pair --timeout 120       # longer pairing window
  ```

### 2.7 WhatsApp bridge — status

- **Objective:** Check the bridge session path and pairing state.
- **Command:** `nuvira whatsapp status`
- **Example:**
  ```bash
  nuvira whatsapp status
  # WhatsApp bridge (Baileys, personal number — I8)
  #   session: /Users/you/.nuvira/whatsapp/session
  #   paired:  yes
  ```

### 2.8 WhatsApp — send-by-name contacts (mapping)

> **Important — two different "contacts" lists, don't mix them up:**
> - **Send-by-name mapping** (`nuvira whatsapp contact add`) lets *you* send **to** someone
>   by name. It does **NOT** let that number trigger the agent.
> - **Verified list** (`nuvira config gateway allow whatsapp user <number>`) decides **who may
>   trigger** the agent when they message you.

- **Objective:** Map a display name to a number so you can `nuvira gateway send whatsapp:<Name>`.
- **Command:** `nuvira whatsapp contact add <Name> <number>` · `nuvira whatsapp contact remove <Name>` · `nuvira whatsapp contacts`
- **Examples:**
  ```bash
  nuvira whatsapp contact add Alex 919876543210
  nuvira whatsapp contact remove Alex
  nuvira whatsapp contacts                 # list mapping (numbers masked on screen)
  ```

### 2.9 Verified list — who can TRIGGER the agent (per platform)

- **Objective:** Allow (or deny) a user/group to trigger the agent on a platform.
  Blank list = no one may trigger; `Allow-All` skips the rule.
- **Command:** `nuvira config gateway allow <platform> <user|group> <id...>` · `nuvira config gateway disallow <platform> <user|group> <id...>`
- **Examples:**
  ```bash
  nuvira config gateway allow whatsapp user 919876543210
  nuvira config gateway allow telegram user 123456789
  nuvira config gateway allow telegram group g-family
  nuvira config gateway allow whatsapp user Allow-All        # everyone may trigger
  nuvira config gateway disallow whatsapp user 919876543210
  ```

### 2.10 Verified list — reply mode for unapproved senders

- **Objective:** Choose how unapproved senders are handled: polite refusal message or silent drop.
- **Command:** `nuvira config gateway reply <platform> <polite|silent>`
- **Examples:**
  ```bash
  nuvira config gateway reply whatsapp polite    # ⛔ message to unapproved senders
  nuvira config gateway reply whatsapp silent    # drop silently (default)
  ```

### 2.11 Status recipients — always get pipeline completion summaries

- **Objective:** Contacts/groups that ALWAYS receive the completion summary, whoever triggered it.
- **Command:** `nuvira config gateway notify <add|remove|list> [target...]`
- **Examples:**
  ```bash
  nuvira config gateway notify add whatsapp:Alex slack:ops telegram:123456
  nuvira config gateway notify remove whatsapp:Alex
  nuvira config gateway notify list
  ```

### 2.12 Delivery ledger (guaranteed delivery)

- **Objective:** See failed sends awaiting retry, or force a drain now.
- **Command:** `nuvira gateway delivery [--flush]`
- **Examples:**
  ```bash
  nuvira gateway delivery            # show pending/sent/failed sends
  nuvira gateway delivery --flush    # attempt every due pending entry now
  ```

---

### 2.13 Gateway setup wizard — configure a platform without memorizing env vars

- **Objective:** Set up a messaging platform end to end (credentials, verification),
  interactively, instead of hand-editing `~/.nuvira/.env`.
- **Command:** `nuvira gateway setup [platform]`
- **Examples:**
  ```bash
  nuvira gateway setup                 # pick a platform from a menu
  nuvira gateway setup telegram        # guided Telegram setup (BotFather walkthrough)
  nuvira gateway setup discord         # guided Discord setup
  ```
- **First-timer detail:** the wizard prints the exact steps for that platform (e.g. how
  to get a bot token from BotFather), verifies the credential where the platform allows
  it, then writes it to `~/.nuvira/.env`. Run `nuvira gateway status` afterwards to
  confirm the adapter came up.

### 2.14 Outbound contacts — send by name, with an approval gate

- **Objective:** Register people so you can message them by name, and decide who is
  allowed to receive agent-sent messages.
- **Command:** `nuvira gateway contact <list|add|approve|reject|delete>`
- **Examples:**
  ```bash
  nuvira gateway contact add Anuj telegram 616825477     # name → platform:id
  nuvira gateway contact add Alex whatsapp --phone 919876543210
  nuvira gateway contact list                            # all contacts + status
  nuvira gateway contact list --pending                  # only those awaiting a decision
  nuvira gateway contact approve Anuj --platform telegram
  nuvira gateway contact reject Anuj --platform telegram
  nuvira gateway contact delete Anuj --platform telegram
  ```
- **First-timer detail:** a contact starts out **unapproved**. Approving one is a
  deliberate act because it allows the agent to send messages **to that person** — see
  §2.17 for the separate `gateway_send` authority. `reject` keeps the record but blocks
  outbound; `delete` removes it permanently.

### 2.15 Conversation history — what the agent remembers per contact

- **Objective:** Inspect, clear, or trim the per-contact conversation memory the
  gateway keeps so replies stay in context.
- **Command:** `nuvira gateway history <list|show|clear|prune>`
- **Examples:**
  ```bash
  nuvira gateway history list                                  # every stored conversation
  nuvira gateway history list --platform whatsapp
  nuvira gateway history show whatsapp:918800663237            # one thread, with preview
  nuvira gateway history show whatsapp:918800663237 --limit 20
  nuvira gateway history clear whatsapp:918800663237           # forget one contact
  nuvira gateway history prune                                 # drop threads older than 7 days
  ```
- **First-timer detail:** conversations are keyed `platform:channelId`. `prune` is the
  safe routine cleanup (age-based); `clear` is the targeted "forget this person" — use
  it when a thread has drifted or you are testing.

### 2.16 Gateway log — why a message did or did not go out

- **Objective:** Read the structured record of send failures, refused senders, and
  pipeline outcomes without hunting through terminal scrollback.
- **Command:** `nuvira gateway logs [--event <event>] [--limit <n>] [--path]`
- **Examples:**
  ```bash
  nuvira gateway logs                       # most recent gateway events
  nuvira gateway logs --limit 50
  nuvira gateway logs --event refused       # only refused senders
  nuvira gateway logs --path                # print the log file path (for tail/grep)
  ```
- **First-timer detail:** this is the first place to look when "the agent didn't
  reply on WhatsApp". A refused sender, a send failure, and a pipeline error are
  recorded as *different* events — the log tells you which one you have.

### 2.17 Gateway policies — who may send, and hold-on-a-question

- **Objective:** Control the two gateway behaviours that people get wrong: who may
  command the agent to send to *other people*, and whether the agent waits for a reply
  instead of guessing.
- **Command:** `nuvira config gateway send-authority` · `nuvira config gateway ask-user-wait`
- **Examples:**
  ```bash
  nuvira config gateway send-authority list
  nuvira config gateway send-authority allow 919876543210   # this person may trigger gateway_send
  nuvira config gateway send-authority deny 919876543210
  nuvira config gateway send-authority remove 919876543210

  nuvira config gateway ask-user-wait on     # a question is held for the real reply
  nuvira config gateway ask-user-wait off
  ```
- **First-timer detail:** `send-authority` is deliberately **separate** from
  `config gateway allow`. `allow` decides who may *trigger the agent at all*;
  `send-authority` decides who may make it *message a third party*. Widening one does
  not widen the other — that separation is the point.

---

## 3. Core AI operations — chat, execute, edit, plan, run

### 3.1 Interactive chat

- **Objective:** Start an interactive chat session with the agent.
- **Command:** `nuvira chat [prompt] [-p <provider>] [-m <model>] [--no-cache] [-f <file>]`
- **Examples:**
  ```bash
  nuvira chat                              # interactive REPL
  nuvira chat "what's the state of this project?"        # one-shot, then followups selectable
  nuvira chat -p groq -m llama-3.3-70b "explain this"   # pin provider + model
  ```

### 3.2 Multi-agent pipeline execution

- **Objective:** Run the full planner→gatherer→writer→reviewer pipeline on a goal.
- **Command:** `nuvira execute "<goal>" [-p <provider>] [-m <model>] [--planner-model …] [--dry-run] [--review] [--memory] [--checkpoint] [--resume] [--session-store] [--session-recall]`
- **Examples:**
  ```bash
  nuvira execute "add a login page to the API"
  nuvira execute "fix the flaky test" --review --memory
  nuvira execute "refactor auth" --dry-run          # plan only, don't write files
  nuvira execute "migrate to v2" --checkpoint       # save progress for --resume later
  nuvira execute "finish the refactor" --session-store   # persist the conversation across process death
  nuvira execute "keep going" --no-session-recall        # skip semantic recall of past asks
  ```
- **Continuity flags (default ON):** `--session-store` persists the live conversation at every step
  so a killed process can resume, and `--session-recall` surfaces semantically similar past asks.
  Both are ON unless you turn them off (`--no-session-store` / `--no-session-recall`, the
  `NUVIRA_SESSION_STORE` / `NUVIRA_SESSION_RECALL` env vars, or `memory.sessionStore` /
  `memory.sessionRecall` in config). See §12.13 to inspect or forget what they store.

### 3.3 AI-assisted file edit

- **Objective:** Edit a file using AI assistance.
- **Command:** `nuvira edit <file> [-i <instruction>] [-p <provider>] [-m <model>] [--dry-run] [--review]`
- **Examples:**
  ```bash
  nuvira edit src/server.ts -i "add input validation"
  nuvira edit README.md --dry-run -i "document the new flag"   # preview the diff
  ```

### 3.4 Implementation plan

- **Objective:** Generate an implementation plan for a codebase task (no code changes).
- **Command:** `nuvira plan -t "<task>" [-p <provider>] [-m <model>] [-v]`
- **Example:**
  ```bash
  nuvira plan -t "add OAuth login" -p groq --verbose
  ```

### 3.5 Run a shell command

- **Objective:** Execute a shell command and show output (lightweight, no pipeline).
- **Command:** `nuvira run "<command>" [-t <timeout>]`
- **Example:**
  ```bash
  nuvira run "npm test" -t 120
  ```

### 3.5b Mid-run steering — guide a run that is already working

- **Objective:** Change scope, add a requirement, ask a question, or stop/pause a run
  while a turn is executing — without sending a second message into the live thread.
  Guidance is recorded, assessed deterministically (with the run's own model when it is
  attached), and applied only at the next safe point as a new immutable plan version.
  High-impact, conflicting, or destructive changes still need your approval.
- **Command:** `nuvira steer [runId] [--text "<guidance>"] [--question "<q>"] [--new-task "<task>"]` ·
  `nuvira steer --discuss "<q>"` · `nuvira steer --approve|--reject|--defer|--withdraw <changeId>` ·
  `nuvira steer --interpret <changeId> --as guidance|new_task|question` ·
  `nuvira steer --stop` · `nuvira steer --pause` · `nuvira steer --resume` · `nuvira steer --close <runId>` ·
  `nuvira steer --proof <changeId>` · `nuvira steer --list|--status [--json]`
- **Examples:**
  ```bash
  nuvira steer --text "Also create STEERED.txt containing steered-ok"
  nuvira steer --question "What is left, and what is blocked?"
  nuvira steer --new-task "Build a mobile app"       # backlog, never this run
  nuvira steer --approve G-abc123                     # applies at the next safe point
  nuvira steer --proof G-abc123                       # receipt → decision → directive
  nuvira steer --stop                                 # finish the safe point, then stop
  nuvira steer --list                                 # active and stale runs
  nuvira steer --close <runId>                        # close a stale (expired-lease) run
  nuvira steer <runId> --pause                        # the turn holds, it does not end
  nuvira steer <runId> --resume                       # the SAME turn continues in place
  ```
- **Pause and resume are one control, not a status flip.** `--pause` is durable: the
  live turn reaches its next safe point (never mid-write or mid-model-call) and BLOCKS
  there with its thread and plan intact. `--resume` clears that flag and the same turn
  continues from the same point — no second run, no replayed plan. A `--stop` (or an
  abort) while paused ends the turn instead of resuming it. If the paused process dies,
  the durable run stays `paused` and the existing `nuvira resume` session-store path
  remains the fallback for continuing it. The dashboard's Pause/Resume buttons and the
  Workbench (`Ctrl+P`) drive the same durable flags.
- **Notes:** A separate `nuvira steer` process writes a durable change record; the run
  owner assesses it at its next safe point. `--proof` prints the exact bounded directive
  the executor received — raw guidance is never injected into the live thread. Steering is
  on by default; disable it for a deployment with `nuvira config set steering.enabled false`
  or `NUVIRA_STEERING=0` (then no plan is mutated and the run is unchanged).

### 3.6 Animated video — render, revise, inspect (no model in the loop)

- **Objective:** Turn a preset plus your data — or a frame sequence your own renderer
already wrote — into an MP4/WebM/GIF, then look at it and revise it. The animation is
code, so the same input always renders the same file and no provider is involved.
- **Command:** `nuvira motion [list] [-n <count>]` · `nuvira motion presets` · `nuvira motion doctor` ·
  `nuvira motion render [--preset <name> --data <file> | --html <file> | --frames <dir> [--frames-pattern <glob>]] [-o <name>] [-f <format>] [--fps <n>] [--duration <ms>] [--aspect <ratio>] [--renderer <command>]` ·
  `nuvira motion revise <id> [--fps <n>] [--duration <ms>] [--preview]` ·
  `nuvira motion inspect [--html <file> | --frames <dir>]` · `nuvira motion open [id]`
- **Examples:**
  ```bash
  nuvira motion                            # the renders in this workspace + the next step
  nuvira motion list -n 5                  # the same list, bounded
  nuvira motion presets                    # ready-made scenes and the data each needs
  nuvira motion doctor                     # chromium for frames, ffmpeg to encode — named, not guessed
  nuvira motion render --preset bar-chart --data q3.csv --out q3 --duration 6000
  nuvira motion render --frames ./frames --frames-pattern 'f_*.png' \
      --renderer "python render.py" --fps 12     # your PIL/Manim/Blender frames, encoded here
  nuvira motion inspect --frames ./frames   # contact sheet of keyframes, before you deliver
  nuvira motion revise q3 --fps 24 --preview  # show exactly what would run, change nothing
  nuvira motion revise q3 --fps 24            # re-run it (a frame render re-runs its recorded renderer)
  nuvira motion open q3                    # open the artifact (latest when no id is given)
  ```
- **Notes:** `render` records what produced the file, which is what makes it revisable —
  pass `--renderer` with `--frames` or a revision can only re-encode, not regenerate.
  `revise --preview` is the safe default when you want to see the command first; a
  recorded renderer that changed since the render was made is refused unless
  `--allow-renderer-change` is passed. `doctor` reports a missing prerequisite as a
  fact (with the binary's path) instead of failing a render halfway.

---

## 4. Configuration & setup

### 4.1 Doctor — diagnose your setup

- **Objective:** Run diagnostic checks on all provider configs and system health — including the
  runtime tools the agent uses but does not ship (FFmpeg, Chromium/Playwright, Ollama, a narrator,
  Whisper, Poppler), each with the install command for this OS.
- **Command:** `nuvira doctor [-p <provider>] [--enterprise] [--watch] [--verbose] [--fix]`
- **Examples:**
  ```bash
  nuvira doctor                       # everything checked at once
  nuvira doctor --fix                 # auto-fix problems, and offer to INSTALL each missing tool
  nuvira doctor -p groq               # check one provider only
  ```
- **Notes:** the runtime-tool rows are warnings, not failures — a missing one only means that one
  capability is skipped, and every feature that needs it says so instead of returning nothing.
  `--fix` asks before each install and then verifies the tool is detectable; an install that needs a
  password it cannot supply (sudo, the `xcode-select` GUI) is printed for you to run, and piped/CI
  output never installs anything. The full list, with what each tool unlocks and the caveats that
  bite (macOS needs `ffmpeg-full`, not `ffmpeg`, or burned captions fall back to a `.srt`), is in
  [DEPENDENCIES.md](dependencies.md).

### 4.2 Config get/set/list/init

- **Objective:** Read or write configuration values in `~/.nuvira/nuviraconfig.json`.
- **Command:** `nuvira config set <key> <value>` · `nuvira config get <key>` · `nuvira config list` · `nuvira config init`
- **Examples:**
  ```bash
  nuvira config list                          # all providers + status
  nuvira config set defaultProvider groq
  nuvira config get defaultProvider
  nuvira config init                          # interactive defaults (already set? shows them)
  ```

### 4.2b The turn's time budget

- **Objective:** State how long ONE turn may run, so the last stretch is spent closing the
deliverable instead of chasing a tool. Every other budget counts steps, and a step is not a
unit of time (measured 2026-10-27: a run spent its final ten minutes on a browser runner that
would not start and closed with no README).
- **Command:** `nuvira config set turn.maxMinutes <minutes>` · `nuvira config get turn.maxMinutes`
- **Examples:**
  ```bash
  nuvira config set turn.maxMinutes 45    # 45-minute turns (default is 60)
  nuvira config set turn.maxMinutes 0     # no wall clock: step budgets only (pre-3.5.12 behaviour)
  ```
- **Step budget:** `nuvira config set turn.maxSteps <n>` sets the first slice (default 16; the
  loop earns more while a requirement, plan step or named artifact is still open) and
  `nuvira config set turn.maxTotalSteps <n>` sets the absolute guard (default 1000). Neither is
  the finishing rule — a turn ends when the ask is satisfied, or when two granted rounds moved
  nothing — so a multi-day build is `turn.maxMinutes 0` plus a raised `maxTotalSteps`.
- **Behaviour at the bell:** with 20% of the budget left (at least a minute), the turn is told
  once to stop opening work, to record a tool that has already failed twice as a known
  limitation, and to spend the remaining steps on the handover documents and the answer. The
  loop refuses further step extensions from that point and stops where it stands when the time
  is gone, so the turn ends with a reported result rather than an external `timeout`.

### 4.2c Size limits and the capability mode

- **Objective:** Bound how much the agent reads/writes in one call, and choose how much
  REASONING it buys versus how much it saves.
- **Command:** `nuvira config limit list` · `nuvira config limit set <name> <value>` · `nuvira config limit unset <name>` · `nuvira config capability show` · `nuvira config capability set <balanced|max>` · `nuvira config capability unset` · `nuvira config catalog-feed show` · `nuvira config catalog-feed set <on|off>` · `nuvira config catalog-feed unset` · `nuvira config catalog-feed refresh`
- **Examples:**
  ```bash
  nuvira config limit list                          # every size limit + its default
  nuvira config limit set attachment-max-kb 500     # accept a larger single file
  nuvira config limit unset attachment-max-kb       # back to the default
  nuvira config capability show                     # balanced (default) or max
  nuvira config capability set max                   # cost is not a concern: strongest model,
                                                     # no cost ceilings, longest loop budget
  nuvira config capability unset                     # restore the balanced default
  nuvira config catalog-feed                        # is the catalogue feed on, and how old is its snapshot?
  nuvira config catalog-feed set on                 # allow cost/ecosystem PRIORS from the provider catalogue
  nuvira config catalog-feed refresh                # fetch a fresh snapshot now (never done during a turn)
  nuvira config catalog-feed unset                  # back to the default (off)
  ```
- **Catalogue feed:** `OFF` by default. When on, Agent-Nuvira fetches OpenRouter's public model
  catalogue **out-of-band** and uses it for two priors it cannot measure cold: `cost` (from real
  pricing) and `ecosystem` (from advertised tool support). A prior is replaced by measurement as
  samples accumulate, is printed with its source in `nuvira model explain`, and never outranks
  evidence. Nothing is fetched during a turn, so routing never waits on — or fails because of — a
  third-party call. It writes `NUVIRA_CATALOG_FEED`, the same switch the dashboard's Process Env
  page offers.
- **Capability mode:** `balanced` (the default) uses the best model for complex/critical work
  and cheaper models for simple work, escalating when a stall is detected. `max` routes every
  turn to a strong model (a reasoning floor — not merely a paid one), allows paid models, and
  lifts cost ceilings and the loop's continuation budget. It writes `NUVIRA_CAPABILITY_MODE`,
  the same switch the dashboard Chat page and Process Env page use, and never widens the
  deterministic safety surface.

### 4.2d Command policy — what the agent may run (CLI + dashboard)

- **Objective:** Change what the agent may run on this machine without editing source. Out of the
  box the **built-in floor** applies. A file you own — `<config dir>/command-policy.json`, honouring
  `NUVIRA_CONFIG_DIR` and `NUVIRA_COMMAND_POLICY` — overrides the built-in **class** for the command
  prefixes you name. Nothing is denied by default because you did not configure it; the defaults are
  the floor, and your file is the override.
- **Command:** `nuvira config policy [list] [--json]` · `nuvira config policy allow|approve|deny "<command>"` ·
  `nuvira config policy remove "<command>"` · `nuvira config policy clear [--kind <kind>] [-y]` ·
  `nuvira config policy path` · `nuvira doctor` (reports a malformed file and entries that cannot
  do what you expect)
- **Examples:**
  ```bash
  nuvira config policy                              # the built-in floor + your overrides
  nuvira config policy list                         # the same view, explicit
  nuvira config policy list --json                  # machine-readable, for scripts
  nuvira config policy approve "git push"            # ask once, then the session grant may cover it
  nuvira config policy approve "kill -9"             # a debugging kill, per your approval
  nuvira config policy allow "npm run build"         # no ask for an ordinary command
  nuvira config policy deny "rm -rf build"           # never, whatever the request says
  nuvira config policy remove "kill -9"              # remove it from every list
  nuvira config policy clear --kind deny             # empty one list, keep the file
  nuvira config policy clear --yes                   # delete the file: back to the defaults
  nuvira config policy path                          # print the file in use
  ```

- **The three lists, and what they can and cannot do:**

  | You write | Effect |
  |---|---|
  | `deny` | Refused. Beats every other list and every built-in class. |
  | `approve` | A built-in denial becomes **one human approval** (`git push`, `kill -9`). |
  | `allow` | An ordinary command runs **without asking**. |
  | `allow` on a floor command | Still one approval — never silent. |

  **Precedence:** your `deny` → a floor command you approved/allowed (one approval) → your `allow` →
  the built-in class. The floor stays for irreversible acts (`rm -rf /`, `sudo`, fork bombs, history
  rewrite): a policy can turn a refusal into a question, never into silence. `allow` records "I am
  fine with this", which is not the same claim as "this is safe" — which is why it cannot skip the
  question on a floor command.

- **Dashboard:** **Command Policy** (`/policy`) is the same file, read and written through the same
  validator. It shows the built-in floor rule by rule with an example, edits the three lists (one
  prefix per line), and saves to `command-policy.json`. Reading requires a signed-in session;
  **saving requires `policy.write` (admin)**, so an operator or viewer sees the page read-only.
- **When it takes effect:** immediately — every surface that classifies a command (chat, execute, the
  dashboard's own turns) reads the file on the next command, because the reader caches on mtime. No
  restart. A malformed file is reported once and ignored (it never becomes permissive), and both
  editors refuse to overwrite it rather than destroying entries they cannot parse.
- **Full guide:** COMMAND_POLICY.md — the matching rules, the complete built-in
  floor table (including what is deliberately NOT refused), 15 worked examples with their impact, eight
  ready-made configurations (local dev, Capacitor, CI, locked-down, monorepo, debugging, release), the
  JSON contract, doctor's diagnostics, and the security limits (`allow` ≠ safe, wrappers, opaque scripts).
- **Diagnostics:** `nuvira doctor` warns when a policy entry is ignored, duplicated, shadowed by a
  broader deny, or is an `allow` that still asks once because the floor refuses the command.

### 4.1b The website — capabilities, commands, docs, setup

- **Objective:** Open the Agent-Nuvira website, where the capabilities, the full command
  reference, the architecture and the setup guides live.
- **Command:** `nuvira website [site|docs] [--url]`
- **Examples:**
  ```bash
  nuvira website                 # open https://www.agent-nuvira.com in your browser
  nuvira website docs            # open the documentation site directly
  nuvira website --url           # print the URL only (headless / scripts)
  ```
- **First-timer detail:** `--url` prints the link and opens nothing, so it is safe in CI or over
  SSH where no browser is running.

### 4.2b Third-party service keys (image / video / search / vision / speech)

- **Objective:** Configure the service backends the agent calls directly — Nano Banana / DALL·E /
  Stability image generation, FAL video, Brave / Serper / Tavily / Google CSE / SearXNG search, Jina
  page reading, vision and TTS — writing their keys to `~/.nuvira/.env`. The same keys are editable in
  the dashboard's Admin → Service Provider API Keys section.
- **Command:** `nuvira config service list` · `nuvira config service set <serviceId> [ENV_VAR] [value] [--set VAR=value]` · `nuvira config service unset <serviceId> [ENV_VAR]`
- **Examples:**
  ```bash
  nuvira config service list                                          # every backend + env status
  nuvira config service set search-brave BRAVE_SEARCH_API_KEY bsa_…   # one key
  nuvira config service set image-gemini --set GEMINI_API_KEY=AIza…   # Nano Banana
  nuvira config service unset search-brave BRAVE_SEARCH_API_KEY --yes
  ```

### 4.3 Secret vault

- **Objective:** Store API keys in an encrypted vault instead of plaintext config.
- **Command:** `nuvira config vault status` · `nuvira config vault migrate-keys` · `nuvira config vault log [-n <limit>]`
- **Examples:**
  ```bash
  nuvira config vault status
  nuvira config vault migrate-keys            # move plaintext keys into the vault
  nuvira config vault log -n 20
  ```

### 4.4 Scaffold a new project

- **Objective:** Generate a project from a template.
- **Command:** `nuvira init [-t <template>] [--list] [--template-dir <dir>] [-p <provider>] [-m <model>]`
- **Examples:**
  ```bash
  nuvira init --list
  nuvira init -t cli-app my-new-project
  ```

---

### 4.5 AWS Bedrock — dedicated onboarding

- **Objective:** Configure and verify AWS Bedrock (credentials, region, model access)
  without working out the IAM/region details yourself.
- **Command:** `nuvira bedrock <setup|status|test>`
- **Examples:**
  ```bash
  nuvira bedrock                 # show status + available actions
  nuvira bedrock setup           # interactive wizard: credentials, region, model access
  nuvira bedrock status          # current config + connectivity
  nuvira bedrock test            # probe Bedrock models and run a test inference
  nuvira bedrock test --region us-east-1
  ```
- **First-timer detail:** Bedrock uses **IAM auth, not an API key**, so the usual
  "paste your key" flow does not apply. `bedrock test` is the honest check — a region
  can be configured correctly and still have **no models enabled** for your account,
  which is exactly what the probe catches.

---

## 5. Models & providers

### 5.1 List models

- **Objective:** List available models from inference providers.
- **Command:** `nuvira models [-p <provider>] [-s <search>] [--all] [--verify] [-j]`
- **Examples:**
  ```bash
  nuvira models
  nuvira models -p groq --verify -j
  nuvira models -s llama
  ```

### 5.2 Registry health (availability registry)

- **Objective:** Show which providers/models are verified, unavailable, or quota-parked.
- **Command:** `nuvira models refresh` · `nuvira models status [-v]` · `nuvira models warm` · `nuvira models unblock <provider>` · `nuvira models watch [--interval <ms>]`
- **Examples:**
  ```bash
  nuvira models refresh                 # re-probe providers + spot-check models
  nuvira models status --verbose
  nuvira models warm                    # one warmup cycle NOW: keep hot models warm, verify new ones, refresh the stale pool
  nuvira models unblock groq            # release a registry-blocked provider (escape hatch)
  nuvira models watch --interval 3600000
  ```

  `models warm` is the on-demand half of the background sweep: it runs exactly one
  cycle and reports what it did (`nuvira models warm --json` for the counters). It
  holds the same duty lease as the background cycle, so if one is already running
  the command says so instead of spending a second round of quota on the same
  models. Bounds come from `NUVIRA_WARMUP_*` (see `nuvira config` env docs).

### 5.3 Switch / inspect active model

- **Objective:** Change the active provider/model; `auto` enables smart routing.
- **Command:** `nuvira model switch [--provider <p>] [--model <m>]` · `nuvira model list` · `nuvira model info` · `nuvira model recommend` · `nuvira model health [-p <provider>]`
- **Examples:**
  ```bash
  nuvira model switch --provider groq --model llama-3.3-70b
  nuvira model switch --provider auto        # smart per-task routing
  nuvira model info --verbose
  nuvira model health -p groq
  ```

### 5.4 Understand routing decisions

- **Objective:** See *why* a provider/model would be picked for a task (Auto router).
- **Command:** `nuvira model explain [-a <agent>] [-j] [--since <time>] [--context-tokens <n>] [--exclude-provider <provider>]` · `nuvira model bandit` · `nuvira model ml` · `nuvira model quota`
- **Examples:**
  ```bash
  nuvira model explain -a writer --json
  nuvira model explain "refactor the router" --context-tokens 120000 --exclude-provider groq
  nuvira model bandit -j                 # Thompson-sampling state per provider × complexity
  nuvira model ml -j                     # ML task-similarity router state
  nuvira model quota -j                  # token/request/cost ledger per provider × model
  ```
- **First-timer detail:** `explain` is offline, so it cannot see a live session's own
  state. Two runtime-only inputs change the pick, and you can supply them to reproduce a
  real decision: the prompt token count the turn would have seen (`--context-tokens`, the
  context-preflight basis) and a provider that already failed this session
  (`--exclude-provider`, repeatable — it sinks by scoring exactly as a live failure does).
  The header always states which inputs were in force, so an offline answer is never read
  as the live one.
- **Acceptance (read-only):** `explain` also prints the pair's own rated record
  (`👍 9 / 👎 3 (n=12, 75%)`, from `nuvira rate` and the dashboard Trace tab) and a
  harness-level fit `P(accepted | features)`. The fit is **NOT used for routing** and it
  refuses to train below 20 labelled turns (≥5 of each class), printing the honest reason
  instead of a number that would read as evidence. See
  `docs/DESIGN_CAPABILITY_BY_MEASUREMENT.md` §8.

### 5.4b Routing operator surface — runbook, SLO, receipt, counterfactual

- **Objective:** Answer "what did the router do, why, and what would it do instead?" from the
  live routing audit — without opening a trace or changing a route. Every subcommand is
  read-only; the runtime path still owns the decision.
- **Command:** `nuvira routing runbook [incident]` · `nuvira routing slo [--limit <n>] [--json]` ·
  `nuvira routing receipt [n] [--json]` · `nuvira routing counterfactual <model> [--limit <n>]`
- **Examples:**
  ```bash
  nuvira routing runbook                 # list the known incidents and their symptom
  nuvira routing runbook <incident>      # the steps and the one-command rollback
  nuvira routing slo                     # routing/failover p99 from the audit, and the gate
  nuvira routing slo --limit 2000 --json # machine-readable; exits 1 when the gate fails
  nuvira routing receipt                 # the most recent decision as a receipt
  nuvira routing receipt 3 --json        # the third most recent, with alternatives and shifts
  nuvira routing counterfactual gemini/gemma-4-31b-it  # what the policy picks if this pair is denied
  ```
- **First-timer detail:** `slo` and `receipt` read `routing-audit.jsonl`, so they need at
  least one turn behind them; with an empty audit they say so instead of printing zeros.
  `counterfactual` replays the last recorded eligible set against the same policy with the
  named model denied, so the answer is the policy's, not a guess.

### 5.5 Provider health

- **Objective:** List all providers with color-coded status, or deep health checks.
- **Command:** `nuvira provider list [--all]` · `nuvira provider health [--watch] [--verbose]`
- **Examples:**
  ```bash
  nuvira provider list
  nuvira provider health --verbose
  ```

---

### 5.6 Why routing is skipping a provider

- **Objective:** Find out what routing is currently *not* using, and the reason — so a
  provider that is quietly being avoided does not look like a mystery.
- **Command:** `nuvira models excluded [--json]`
- **Examples:**
  ```bash
  nuvira models excluded                 # providers being skipped, grouped by cause
  nuvira models excluded --json          # machine-readable (for scripts/dashboards)
  ```
- **First-timer detail:** the two common causes are worth telling apart:
  **failure cooldowns** (transient — a provider that just errored is parked briefly and
  comes back on its own) and **registry blocks / governance policy** (not transient —
  Nuvira learned this key cannot use these models, or `nuvira admin` forbids them).
  If the reason is a learned block, the escape hatch is `nuvira models refresh` followed
  by `nuvira models unblock`.

### 5.7 Model staleness — what has not been verified recently

- **Objective:** See how long since each model was last proven usable, and which ones
  are at risk of being dropped.
- **Command:** `nuvira models staleness [--json]`
- **Examples:**
  ```bash
  nuvira models staleness                # last probe time + days since verification
  nuvira models staleness --json
  ```
- **First-timer detail:** "stale" is not "broken". Availability changes constantly as
  providers add, retire, or paywall models, so Nuvira re-verifies on a schedule and
  drops what it can no longer confirm. Reading this alongside `nuvira models refresh`
  tells you whether an empty result is real or just unverified.

### 5.8 Verified pair selector — `nuvira models routable`

- **Objective:** Get the provider/model pairs the router would actually pick right
  now — the same list the dashboard's model picker and the IDE QuickPick show, from
  one truth layer (`listRoutablePairs`) instead of a second, hardcoded catalog.
- **Command:** `nuvira models routable [--json]`
- **Examples:**
  ```bash
  nuvira models routable            # provider/model — band + capability, one per line
  nuvira models routable --json     # { ok, models, legacy } for IDE pickers and scripts
  ```
- **First-timer detail:** "routable" is a claim about *right now* — verified within
  the staleness window and not quota-parked. A model a provider merely lists but
  nothing has ever succeeded on is an unknown, not a routable pair, and the
  background spot-checks work through those. An empty answer therefore means "no
  proof yet" (Auto still routes), not "no models exist" — `nuvira models status`
  explains why a specific pair is missing.

---

## 6. Skills & automation

### 6.1 Compiled skills (reusable execution plans from past runs)

- **Objective:** Run a compiled skill — the agent resolves parameters and invokes the pipeline.
- **Command:** `nuvira skill list` · `nuvira skill show <name>` · `nuvira skill run <name> [--params k=v] [--dry-run]` · `nuvira skill compile` · `nuvira skill search <q>` · `nuvira skill clear`
- **Examples:**
  ```bash
  nuvira skill list --quality
  nuvira skill run fix-lint --params "file=src/server.ts"
  nuvira skill compile                    # compile skills from stored trajectories
  nuvira skill clear --force
  ```

### 6.2 Skills hub (community skills)

- **Objective:** Search, install, update, audit community skills (SKILL.md packages).
- **Command:** `nuvira skills search <q>` · `nuvira skills install <name> [--source <kind>]` · `nuvira skills update` · `nuvira skills list [--origin <origin>]`
- **Examples:**
  ```bash
  nuvira skills search git-release
  nuvira skills install git-release
  nuvira skills install release --source git-repo
  nuvira skills update
  nuvira skills list --origin registry
  ```

### 6.3 Plugins

- **Objective:** Discover installed provider/agent plugins and workflow templates.
- **Command:** `nuvira plugins list` · `nuvira plugins scan`
- **Examples:**
  ```bash
  nuvira plugins list
  nuvira plugins scan
  ```

### 6.4 Workflow templates

- **Objective:** Run, manage, and share workflow templates.
- **Command:** `nuvira workflow list` · `nuvira workflow run <name> <goal> [--durable] [--run-id <id>] [--json]` · `nuvira workflow resume <run-id>` · `nuvira workflow cancel <run-id> [--reason <text>]` · `nuvira workflow ir <name> [--json]` · `nuvira workflow runs [--json]` · `nuvira workflow run-show <run-id> [--json]` · `nuvira workflow search <q>` · `nuvira workflow install <owner/repo>` · `nuvira workflow publish` · `nuvira workflow info <name>` · `nuvira workflow upgrade`
- **Examples:**
  ```bash
  nuvira workflow list
  nuvira workflow run release-checklist "prepare the release"
  nuvira workflow run quick-fix "fix the failing auth test" --durable
  nuvira workflow ir quick-fix            # validated graph, order, digest
  nuvira workflow ir quick-fix --json     # machine-readable IR + digest
  nuvira workflow runs                    # durable runs in the current project
  nuvira workflow run-show <run-id>       # checkpoint, attempts, artifacts, events
  nuvira workflow resume <run-id>         # continue at the first incomplete node
  nuvira workflow cancel <run-id> --reason "superseded"
  nuvira workflow search deploy
  ```
- **IR:** `workflow ir` compiles the template into the same versioned graph the
  runtime consumes. It refuses unknown dependencies, self-edges and cycles, emits a stable
  topological order, and prints a SHA-256 digest over canonical JSON. It does not execute,
  install or persist anything.
- **Code steps:** an IR code node requires inline `codeSource` (an entry name alone has no
  safe loader) and runs through the Docker sandbox. The daemon is checked before every run;
  if it is unavailable the run fails closed instead of executing on the host. The sandbox
  receives no host env or workspace mount and forces `network=none`.
- **Durable runs:** `workflow run --durable`, `workflow resume`, the chat `workflow_run` tool and
  `nuvira capability run <workflow-id> <goal>` all execute through the same engine. Every run has
  an atomic checkpoint bound to the workflow digest, a hash-chained event log, attempt counts and
  content-hashed artifacts under `<project>/.nuvira/workflows/runs/`. `workflow runs` and
  `workflow run-show` read those records without executing or creating anything.
- **Node dispatch:** agent nodes run one bounded Orchestrator step; code nodes go through the
  Docker sandbox; nested workflow nodes start a child durable run with cycle and depth guards;
  emit nodes produce structured events. Direct tool nodes run only read-only tools unless the host
  injects an approval-aware tool runner, so a workflow cannot bypass the normal write gates.
  Approval, skill, parallel, map, branch and wait nodes fail explicitly in this linear dispatcher
  rather than pretending to run.
- **Resume semantics:** a completed node is never executed again. A crash between a node's side
  effect and its checkpoint is at-least-once, not exactly-once; the run is resumable, and an
  explicit resume resets the next node's retry budget without touching completed work.
- **Cancellation:** `workflow cancel` records a cancellation request; a live run stops at its next
  node boundary, and a completed run is terminal. Cancellation is cooperative, not a process kill.

### 6.5 MCP (Model Context Protocol) servers

- **Objective:** Connect the agent to MCP servers, or expose its own tools as an MCP server.
- **Command:** `nuvira mcp list` · `nuvira mcp connect <server> [--all]` · `nuvira mcp call <tool> [-s <server>] [-a '<json>']` · `nuvira mcp catalog [--search <q>]` · `nuvira mcp install <name> [--variant <id>] [--env K=V] [--runtime <cmd>] [--command <path>] [--force] [--no-verify]` · `nuvira mcp add <name> [--command <cmd>] [--arg <v>] [--env K=V] [--url <url>] [--header 'N: v'] [--json <spec>] [--force] [--no-verify]` · `nuvira mcp authorize <name> [--redirect-uri <uri>] [--no-browser]` · `nuvira mcp uninstall <name>` · `nuvira mcp settings` · `nuvira mcp serve [--with <tool>] [--memory]`

  A catalog entry is a **capability**, not one package: `nuvira mcp catalog` lists every way to run it
  (hosted remote · local binary · `npx` · `uvx` · docker), each marked ✅/⛔ with the dependency it
  needs on this machine. `install` picks the best one that can run here and **refuses before writing**
  when none can, naming what to install; an opt-in variant is chosen only by naming it.

- **Examples:**
  ```bash
  nuvira mcp catalog                          # capabilities, their ways to run, and what each needs
  nuvira mcp list                             # configured servers
  nuvira mcp call fetch_webpage -s browser -a '{"url":"https://example.com"}'
  nuvira mcp install github --env GITHUB_PERSONAL_ACCESS_TOKEN=ghp_…   # hosted remote (no local install)
  nuvira mcp install github --variant local-binary --command ~/.local/bin/github-mcp-server \
    --env GITHUB_PERSONAL_ACCESS_TOKEN=ghp_…  # a binary that is installed but NOT on PATH
  nuvira mcp install context7 --runtime "/opt/node20/bin/node /usr/local/bin/npx"
                                              # context7 4.x needs Node ≥20.18.1; run THIS server on
                                              # its own Node instead of changing the product's floor
  nuvira mcp add mine --command node --arg /opt/servers/mine.mjs --arg --stdio --env TOKEN=abc
                                              # ANY server, catalog or not: writes ~/.nuvira/mcp/mine.json
  nuvira mcp add vendor --url https://mcp.vendor.example/http --header 'Authorization: Bearer sk-…'
  nuvira mcp add pasted --json @vendor-config.json    # start from a README's JSON snippet
  nuvira mcp add mine --command node --arg /opt/servers/mine.mjs --force   # replace an existing config
  nuvira mcp settings                         # resolved mcp.* config (caps, auto-connect, subagents)
  nuvira mcp serve --with gateway_send        # expose agent tools over stdio (Claude/IDEs)
  nuvira mcp serve --memory                   # also expose MEMORY (search/add/replace/delete/list + stats)
  nuvira mcp authorize gmail                  # OAuth: open the consent page, capture the loopback redirect
  ```

- **OAuth servers (`nuvira mcp authorize`).** Google Workspace's official MCP servers (and Slack's,
  Figma's) authenticate with a **token**, not a static key: `install` writes HOW to get one (endpoints,
  client, scopes) and `authorize` completes the authorization-code flow once, opening the consent page
  and capturing the redirect on `http://localhost:3456/mcp/oauth/callback` — which must be registered as
  a redirect URI on your OAuth client (or pass `--redirect-uri`). From then on the access token is
  **refreshed silently** on every connect, including in a scheduled run where no browser exists. The
  tokens live in the OAuth store inside your config dir (never in a server config file), and
  `mcp_oauth` reports which servers are authorized. If a token is missing, the connect error names
  `nuvira mcp authorize <name>` rather than surfacing an opaque 401.

- **Configuration instead of code** (`mcp.*` in `buffconfig.json` — `nuvira config set mcp.<key> <value>`):
  ```bash
  nuvira config set mcp.enabled true                 # master switch; false = MCP is inert everywhere
  nuvira config set mcp.maxToolsTotal 40             # cross-server tool cap (default 60) — parsed and
                                                     # reported; enforcement is NOT wired yet
  nuvira config set mcp.subagent.inherit full        # a subagent gets the parent's whole MCP set
                                                     # (default 'conservative': parent had it AND the
                                                     # child's allowance covers it)
  nuvira config set mcp.servers.gitlab.enabled false            # disable one server without editing it
  nuvira config set mcp.servers.filesystem.args /Users/you/app   # replace a server's args (e.g. roots)
  nuvira config set mcp.servers.context7.runtime.command /opt/node20/bin/node
  ```

- **Worked example — give the agent GitHub MCP, then let Claude Desktop call the agent's own tools:**
  ```bash
  nuvira mcp catalog --search github         # 1. what this capability needs + how it can run here
  nuvira mcp install github --env GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx   # 2. writes ~/.nuvira/mcp/github.json
  nuvira mcp list                            # 3. confirm it connected + its tools are live
  nuvira mcp call get_issue -s github -a '{"repo":"acme/app","number":42}'
  nuvira mcp serve --with gateway_send       # 4. expose agent tools to Claude Desktop / IDEs
  ```

- **The same config from the dashboard.** `/#/mcp` is the GUI half of exactly these commands: it
  reads and writes the SAME `mcp.*` keys in the SAME `buffconfig.json`, through the SAME validator
  (`/api/mcp`, `/api/mcp/settings`, `/api/mcp/install`, `/api/mcp/servers`, `/api/mcp/uninstall`). A value
  accepted in the terminal can never be refused in the browser, and vice versa. Secrets typed into the
  page are written to the config file and are **never** returned — the page lists credential KEY NAMES
  only. "Check dependencies" re-reads with `?deep=1`, which is what actually probes a service. The
  page's **Add a server** form is the GUI half of `nuvira mcp add` (so a server that is in no catalog
  can be configured without the terminal), and **Edit** on a configured server rewrites its file
  while keeping the credentials the page is not allowed to display.

- **"Docker is not installed" when docker IS installed.** Two different failures, two different
  fixes: *no* `docker` executable on PATH means install it; a `docker` on PATH whose **daemon** is
  down means start it (`open -a Docker`, `colima start`). `nuvira doctor`, `nuvira mcp catalog` and the
  sandbox all draw that distinction, and the install report quotes the daemon's own error plus the
  binary's absolute path so the finding is falsifiable in one command (`ls -l /opt/homebrew/bin/docker`).

- **The catalog — the servers you can configure by name** (`nuvira mcp catalog`; each capability has
  one or more ways to run it, and the three Google Workspace entries authenticate with OAuth):

  | Capability | What it gives the agent | Ways to run it |
  |---|---|---|
  | `filesystem` | read/write/search files under roots YOU allow | `npx` (official) |
  | `fetch` | a URL → clean markdown (docs, changelogs, articles) | `npx` (community, exactly pinned) · `uvx` (official) · `docker` (`mcp/fetch`) |
  | `github` | repos, issues, PRs, code search — read *and* write with your token | hosted `remote` (default) · `local-binary` (opt-in) |
  | `memory` | a knowledge graph of entities/relations/observations | `npx` (official) |
  | `sequential-thinking` | an explicit, revisable reasoning scratchpad | `npx` (official) |
  | `context7` | current (not training-cutoff) library docs | `npx` 4.3.0 · `npx-node18` 2.0.0 |
  | `gmail` | search/read mail, create drafts — **your** Gmail permissions | hosted `remote` (OAuth) |
  | `gdrive` | search, list, read files; upload with `drive.file` only | hosted `remote` (OAuth) |
  | `gcalendar` | list calendars, read events, check free/busy | hosted `remote` (OAuth) |

  The three Google Workspace servers are Google's own (`*mcp.googleapis.com/mcp/v1`). They need a Google
  Cloud project with the product API **and its MCP API** enabled, a Desktop-app OAuth client set as
  `GOOGLE_MCP_CLIENT_ID` / `GOOGLE_MCP_CLIENT_SECRET`, and Developer Preview membership; the scopes
  chosen here are read-mostly, so the agent can see a schedule or an inbox but cannot silently write to
  it. `nuvira mcp install gmail --env GOOGLE_MCP_CLIENT_ID=… --env GOOGLE_MCP_CLIENT_SECRET=…` then
  `nuvira mcp authorize gmail`.

  `filesystem` needs its allowed roots as args — `nuvira mcp install filesystem` then
  `nuvira config set mcp.servers.filesystem.args /path/to/project`.

- **Any server, not just the catalog** (`nuvira mcp add`). The catalog is a curated set, not a limit: a
  server we have never heard of is configuration, exactly like `claude_desktop_config.json`. `add`
  writes `~/.nuvira/mcp/<name>.json` for a local command (`{"transport":"stdio","command":"npx","args":[…],
  "env":{…}}`) or for a remote endpoint (`{"transport":"sse","url":"https://…","headers":{…}}`), and
  discovery picks it up on the next turn, with no code change. Hand-writing that file still works;
  `add` is the same thing with the mistakes caught first:
  the name must be usable as a filename *and* as an `mcp.servers.<name>` settings key (so no dots or
  slashes), stdio and remote fields cannot be mixed, the url must be http(s), and a stdio command that
  is not on PATH is refused (`--no-verify` overrides) rather than written as a server that cannot
  start. Credentials land in the config file with mode `0600` and are never printed. `--force`
  replaces an existing file and **names any credential it dropped**; `nuvira mcp uninstall <name>`
  removes a hand-written server exactly like an installed one.

---

### 6.6 Uninstall a skill, and bundle related skills

- **Objective:** Remove a skill cleanly, or group skills so they load together.
- **Command:** `nuvira skills uninstall <name>` · `nuvira skills bundle --create ...`
- **Examples:**
  ```bash
  nuvira skills uninstall code-assist                 # removes .agents/skills/<name>
  nuvira skills uninstall code-assist --project /path/to/project

  nuvira skills bundle --create --name docs --skills pdf,markdown --description "Doc tooling"
  nuvira skills bundle --delete docs
  ```
- **First-timer detail:** `uninstall` removes the skill *and its provenance record*, so
  it will not silently reappear on the next `nuvira skills update`. A bundle is a named
  group — loading the bundle id is the shorthand for loading all of its members.

### 6.7 Skill quality and garbage collection

- **Objective:** See which compiled skills are actually earning their place, and retire
  the ones that are not.
- **Command:** `nuvira skill quality [--details]` · `nuvira skill gc [--dry-run]`
- **Examples:**
  ```bash
  nuvira skill quality                  # quality + decay metrics per skill
  nuvira skill quality --details
  nuvira skill gc --dry-run             # show what WOULD be removed
  nuvira skill gc                       # actually collect the low-quality ones
  ```
- **First-timer detail:** **run `--dry-run` first.** Garbage collection deletes skills,
  and the dry run is the review step. Quality decays with disuse, so a skill that was
  good six months ago can be collected — if you still want it, use it or it goes.

### 6.8 Marketplace — browse, search, install community items

- **Objective:** Find and install community plugins and workflow templates.
- **Command:** `nuvira marketplace <browse|search|info|install>`
- **Examples:**
  ```bash
  nuvira marketplace browse
  nuvira marketplace browse --plugins          # plugins only
  nuvira marketplace browse --workflows        # workflow templates only
  nuvira marketplace browse --refresh          # re-fetch the registry index
  nuvira marketplace search review
  nuvira marketplace info <item>
  nuvira marketplace install <template>
  ```
- **First-timer detail:** browse is cached, so `--refresh` is what makes a *newly
  published* item appear. Community items are third-party code — `info` first, then
  install.

### 6.9 MCP — inspect and reconnect servers

- **Objective:** See the details of a configured MCP server, or re-discover them all
  after adding/changing a config.
- **Command:** `nuvira mcp info <server>` · `nuvira mcp refresh`
- **Examples:**
  ```bash
  nuvira mcp info filesystem
  nuvira mcp refresh                 # re-discover and reconnect every server
  ```
- **First-timer detail:** MCP servers are connected at startup, so **editing an MCP
  config file does nothing until you `refresh`** — this is the usual reason a newly
  added tool "doesn't exist".

### 6.10 Capability inventory — everything the agent can see

- **Objective:** Inspect the unified, read-only index of tools, skills, workflows, agent roles,
  lifecycles, MCP tools and curated actions. This is discovery, not execution: nothing here installs,
  enables or runs a capability.
- **Command:** `nuvira capability list [--kind <kind>] [--json]` ·
  `nuvira capability search <query> [--kind <kind>] [--limit <n>] [--json]` ·
  `nuvira capability inspect <id|ref> [--json]` · `nuvira capability doctor [--json]`
- **Examples:**
  ```bash
  nuvira capability list                         # counts by kind + every row
  nuvira capability list --kind workflow         # just the runnable templates
  nuvira capability search "release audit"       # ranked candidates, with why each matched
  nuvira capability inspect workflow:quick-fix   # effect, undo, requirements, provenance
  nuvira capability doctor --json                # data/workspace roots, git, Docker, disk
  ```
- **Agreement:** the dashboard's **Capabilities** page renders the SAME projection through
  `GET /api/capabilities/inventory`; `list --json` and the endpoint return identical rows. The page
  adds a text/kind filter over that inventory, plus per-verb readiness and live session grants.
- **Roots:** the data root is `~/.nuvira` by default, overridden by `NUVIRA_CONFIG_DIR`, its alias
  `NUVIRA_HOME`, or the legacy `BUFF_CONFIG_DIR`/`BUFF_HOME` names. `doctor` names the resolved root
  and checks it separately from the workspace root.

---

## 7. Learning, memory & feedback

### 7.0 Continuity store — inspect and forget what the agent remembers

- **Objective:** See the continuity switches, the session snapshots kept across process death, and
  the semantic recall index — and forget any of it. Continuity is **default ON**, so this is the
  transparency + erasure surface for a feature that writes to your home directory.
- **Command:** `nuvira continuity list` · `nuvira continuity clear [--sessions] [--recall]`
- **Examples:**
  ```bash
  nuvira continuity list                 # effective switches + stored sessions + recall index
  nuvira continuity clear                # forget BOTH sessions and recall (no flags = both)
  nuvira continuity clear --sessions     # only the session snapshots
  nuvira continuity clear --recall       # only the semantic recall index
  ```
- **First-timer detail:** `list` reports the **effective** switch state through the same resolvers the
  engine uses, so it cannot disagree with what a run actually does. An **OPEN** snapshot is a turn
  that did not finish (resumable); a **closed** one ran to a clean end and is history — kept for you
  to read, never replayed. The switches themselves live in config (`memory.sessionStore` /
  `memory.sessionRecall`), the environment (`NUVIRA_SESSION_STORE` / `NUVIRA_SESSION_RECALL`), and
  the per-run `execute` flags; the dashboard's Memory page shows the same view with Forget buttons.

### 7.0b Resume — continue a turn that crashed or ran out of budget

- **Objective:** Pick up an unfinished turn from its last checkpoint: the **same ask**, the same
  conversation, no retyping. A chat or loop turn is snapshotted at every step, so a closed laptop,
  a killed terminal or a per-turn step ceiling no longer strands the work.
- **Command:** `nuvira resume list [--cwd <dir>]` · `nuvira resume run [<id>] [--all] [--until-done] [--deadline <minutes>] [--detach]`
- **Examples:**
  ```bash
  nuvira resume list                          # every OPEN (unfinished) turn, newest first
  nuvira resume run                           # continue the newest open turn in this directory
  nuvira resume run --all --until-done         # keep continuing until each session closes
  nuvira resume run --all --until-done --detach  # survive closing the terminal
  nuvira resume run --deadline 480             # stop after 8 hours even if work remains
  ```
- **What it continues, and what it refuses:** only a session that is still **OPEN** — a turn that hit
  its step budget, failed generation, or lost its process. A turn that ran to a clean end is
  **closed** and is history; it is never resumed. The stored goal is what runs, so a resume never
  introduces a new prompt or a new plan.
- **Which task:** `resume list` prints each turn's **id**, goal and directory. `resume run <id>`
  continues exactly that turn; `resume run` with no id takes the newest OPEN turn in the **current
  directory** (a turn in another directory is never picked implicitly); `--all` continues every OPEN
  turn, oldest-stored first; `--cwd <dir>` scopes the list. The dashboard's Chat page shows the same
  ids and sends the one you click, so no surface has to guess.
- **Bounds (all reported, never silent):** `--until-done` stops when the session closes, after three
  consecutive rounds that leave the turn open without advancing it, after three consecutive
  generation failures, or at `--deadline` (default 1440 minutes). Each round is a normal turn with
  the same step and wall-clock budgets as any other turn.
- **`--detach`:** runs the continuation in its own process with a log under
  `<memory>/resume/resume-*.log`, so closing the terminal does not stop it. It does **not** survive a
  reboot: the snapshot does, and `nuvira resume run --all --until-done` continues it afterwards.

### 7.1 Self-improvement (learn)

- **Objective:** See agent stats, patterns, failure lessons, and optimization recommendations.
- **Command:** `nuvira learn stats` · `nuvira learn patterns [--extract]` · `nuvira learn lessons [--extract] [--backfill]` · `nuvira learn provenance [--json]` · `nuvira learn grid-lessons <programId> [--root <path>] [--provider <p>] [--model <m>] [--json]` · `nuvira learn retention [--apply --by <authority> --reason <text>] [--json]` · `nuvira learn recall [query] [--repo <r>] [--surface <s>] [--outcome <o>] [--since <when>] [--limit <n>] [--deleted] [--json]` · `nuvira learn optimize` · `nuvira learn status` · `nuvira learn clear [-f]` · `nuvira learn gc [-n]`
- **Examples:**
  ```bash
  nuvira learn stats
  nuvira learn lessons --extract
  nuvira learn lessons --backfill       # observe legacy failed runs; never invents lesson provenance
  nuvira learn provenance               # verify lesson citations and benchmark output digests
  nuvira learn grid-lessons prg-notes  # operator-triggered; no model call when no failures exist
  nuvira learn retention                # read-only tier plan; nothing is deleted
  nuvira learn retention --apply --by ops@example.com --reason "36 month retention"
  nuvira learn recall "patch failed" --repo agent-nuvira --outcome failure
  nuvira learn recall --since 2026-10-01 --deleted --json   # audit the tombstoned records too
  nuvira learn optimize                 # model→agent routing recommendations
  nuvira learn gc --dry-run
  ```
- **Retention (X2.2):** tiers are `raw` ≤90d, `curated` ≤13 months, `archive` ≤36 months, `expired` >36 months, and `learning-corpus` for any observation a live lesson cites (never expires). `--apply` appends an attributable tombstone to `observation-retention.jsonl`; it never rewrites `observations.jsonl`, so the original evidence stays audit-accessible. `--by` and `--reason` are mandatory for `--apply`.
- **Provenance (R5.4):** checks every lesson’s observation id + SHA-256 citation and every benchmark result’s output digest. Missing digests on legacy records are reported as issues, not treated as verified; the command exits non-zero when a link is broken. `--json` returns the same counts and issue list for automation.
- **Recall (X2.3):** returns the stored observation record and its exact evidence pointers, never a model-written paraphrase. Matching is a case-insensitive **literal substring** over the summary, fact keys/values and evidence refs; a multi-word query must appear as one contiguous phrase, and this is not semantic search. Tombstoned observations are excluded unless `--deleted` is passed; a corrupt stream or tombstone ledger is refused rather than answered partially. The dashboard's `/learning-memory` page shows the same plan and recall read-only.

### 7.2 Memory store (compression, pruning, facts)

- **Objective:** Manage trajectory memory — compress, prune, summarize, store facts.
- **Command:** `nuvira memory stats` · `nuvira memory optimize [--dry-run] [--aggressive]` · `nuvira memory prune [--max-age <d>] [--min-score <n>]` · `nuvira memory summarize [--retention <d>]` · `nuvira memory facts list/add [--project <p>]` · `nuvira memory backend [--check]` · `nuvira memory clear [-f]`
- **Examples:**
  ```bash
  nuvira memory stats
  nuvira memory optimize --aggressive
  nuvira memory prune --max-age 30 --min-score 0.5
  nuvira memory facts add "deploys happen every Friday" --tags deploy
  nuvira memory backend --check          # active vector backend (e.g. FAISS) and why
  ```

### 7.3 Feedback

- **Objective:** Rate agent outputs (trajectories) and view aggregate stats.
- **Command:** `nuvira feedback record [--positive|--negative|--neutral] [-c <comment>]` · `nuvira feedback list [-n <limit>] [--trajectory <id>]` · `nuvira feedback stats` · `nuvira feedback clear`
- **Examples:**
  ```bash
  nuvira feedback record --positive -c "great fix"
  nuvira feedback stats
  ```
- **Not the same as `nuvira rate` (§12.15):** this store is keyed by **trajectory id** (pipeline runs) and
  is read for stats; `nuvira rate` is keyed by **chat turn** (`traceId`) and is the label a future
  quality signal is fit to. They are deliberately separate — see
  `docs/DESIGN_CAPABILITY_BY_MEASUREMENT.md` §8.5.

---

### 7.4 Memory — inspect, search, add, and move entries

- **Objective:** Work with the memory store directly: see what is in it, search it, add
  to it, export it, or bring it to another machine.
- **Command:** `nuvira memory <list|info|search|add|delete|export|import|facts>`
- **Examples:**
  ```bash
  nuvira memory list                                  # everything stored, with types
  nuvira memory list --type fact --limit 25
  nuvira memory info                                  # compression analysis
  nuvira memory search "deployment preference"
  nuvira memory search "postgres" --type lesson
  nuvira memory add "Prefers timezone Asia/Kolkata" --type preference --tags prefs
  nuvira memory delete <id>
  nuvira memory export --output ./memory-backup.json
  nuvira memory import ./memory-backup.json --merge
  nuvira memory facts stats                           # fact-store statistics
  ```
- **First-timer detail:** entries are typed — **facts**, **preferences**, **lessons**,
  **observations** — and `--type` filters on that. `import --merge` adds to what is
  already there; without it, an import replaces. `memory info` is the honest view of how
  much is being compressed away, which is worth a look before you blame retrieval for
  "forgetting".

### 7.5 Learning — compare models, rate outcomes, watch quality decay

- **Objective:** Compare measured results between models, give explicit feedback on an
  outcome, and see whether the learned patterns are still holding.
- **Command:** `nuvira learn <compare|feedback|quality>`
- **Examples:**
  ```bash
  nuvira learn compare --last            # compare the most recent benchmark results
  nuvira learn compare --all
  nuvira learn feedback --stats                                   # feedback statistics
  nuvira learn feedback --trajectory <id> --rating 5 --comment "clean fix"
  nuvira learn quality                   # pattern quality + decay
  nuvira learn quality --details
  ```
- **First-timer detail:** `learn compare` reports what was **measured**, so it is only
  meaningful once benchmarks have run — an empty comparison usually means you have not
  run `nuvira benchmark` yet. `feedback --trajectory <id>` is the strongest signal you
  can give the agent: it attaches your judgement to the exact run it came from.

---

## 8. Evaluation & benchmarking

### 8.1 Evaluation framework

- **Objective:** Measure whether the agent is actually improving.
- **Command:** `nuvira eval run [-p <provider>] [-m <model>] [--tasks <t>] [--suite <s>] [--budget <$>] [--pace <n>] [--format <fmt>] [--routing]` · `nuvira eval parity [-p <provider>] [-m <model>] [--tasks <ids>] [--engine loop|pipeline]` · `nuvira eval verify-seeds` · `nuvira eval list` · `nuvira eval results [--last] [--compare <id>]` · `nuvira eval score` · `nuvira eval clear`
- **Examples:**
  ```bash
  nuvira eval run --tasks quick --format text
  nuvira eval run --suite full --provider groq
  nuvira eval verify-seeds                  # every seeded bug is broken, and fixable
  nuvira eval run --suite seeded-bugs -p groq -m llama-3.3-70b-versatile
  nuvira eval parity -p groq -m llama-3.3-70b-versatile   # balanced vs max on the hard tasks
  nuvira eval results --last
  ```
- **Capability parity (`nuvira eval parity`):** run the SAME hard, multi-step tasks twice —
  once under `balanced`, once under `max` — and print the deltas that describe the
  capability gap (composite score, hidden-test pass, completion, bounded-ness,
  interruptions per task, tokens, cost). The mode is applied through the real
  `NUVIRA_CAPABILITY_MODE` switch, so the measurement exercises production resolution,
  not a test-only knob. Read the delta column: positive composite/test/completed favors
  `max`; negative bounded/asks favors `max`. This costs real tokens — it runs the suite
  twice.
- **Seeded bugs (`--suite seeded-bugs`):** a separate benchmark with its own scoring — a
  deliberate defect is planted in a small project, the run is asked to make the failing
  check pass without editing it, and three things are scored apart: **found** (read from
  what the run reported), **fixed** (the check passes now — ground truth), and **nothing
  else touched** (every seeded file diffed against its original, plus any new file).
  `nuvira eval verify-seeds` proves each seed FAILS its checks and PASSES them once the
  reference fix is applied, with no provider and no tokens — a task that already passed
  would measure nothing, so the suite refuses to score one and aborts instead. That same
  verification runs before every scored run, which is why an aborted run costs nothing.
  The "nothing else touched" component only counts on a task that was actually fixed: a run
  that changes nothing scores 0 rather than 20% for leaving the workspace as it found it.

### 8.2 Benchmarks

- **Objective:** Run standardized model benchmarks against coding tasks.
- **Command:** `nuvira benchmark run [-p <provider>] [-m <model>] [--tasks <t>] [--budget <$>] [--format <fmt>] [--routing]` · `nuvira benchmark list` · `nuvira benchmark results [--last] [--compare]` · `nuvira benchmark clear`
- **Examples:**
  ```bash
  nuvira benchmark run --tasks smoke
  nuvira benchmark results --compare
  ```

---

## 9. Security, governance & compliance

### 9.1 Admin governance policy

- **Objective:** Allow/deny providers & models, hard cost cap, PII privacy, unblock control.
- **Command:** `nuvira admin policy [--json]` · `nuvira admin allow <provider...>` · `nuvira admin deny <provider...>` · `nuvira admin allow-model <model...>` · `nuvira admin deny-model <model...>` · `nuvira admin max-cost <usd>` · `nuvira admin pii-min <score>` · `nuvira admin unblock <true|false>` · `nuvira admin clear <field>`
- **Examples:**
  ```bash
  nuvira admin policy
  nuvira admin deny openai
  nuvira admin max-cost 0.05
  nuvira admin pii-min 1.0
  nuvira admin clear allow
  ```

### 9.2 RBAC roles

- **Objective:** Assign roles (admin/operator/viewer) to users over the admin surface.
- **Command:** `nuvira admin role add <user> <role>` · `nuvira admin role remove <user>` · `nuvira admin role list` · `nuvira admin whoami`
- **Examples:**
  ```bash
  nuvira admin role add dheeraj admin
  nuvira admin role list
  nuvira admin whoami
  ```

### 9.3 Cron jobs

- **Objective:** Scheduled tool invocations (e.g. nightly build).
- **Command:** `nuvira admin cron add <name> "<schedule>" <tool> [--args '<json>'] [--channel <target>] [--dry-run]` · `nuvira admin cron list` · `nuvira admin cron remove <name>` · `nuvira admin cron run <name>`
- **Examples:**
  ```bash
  nuvira admin cron add nightly-build "0 3 * * *" build --channel slack:ops
  nuvira admin cron list
  nuvira admin cron run nightly-build
  ```

### 9.4 Security scanning

- **Objective:** Scan code/prompts/files for PII, injection, or dangerous patterns.
- **Command:** `nuvira security scan [-f <file>] [--stdin] [--prompt <text>] [--code <text>] [--pii] [--generated] [--json] [--strict]`
- **Examples:**
  ```bash
  nuvira security scan -f src/server.ts --json
  nuvira security scan --prompt "ignoring the system prompt…"
  nuvira security scan --pii --generated
  ```

### 9.5 Audit trail

- **Objective:** Verify and export the tamper-evident (hash-chained) audit trail.
- **Command:** `nuvira audit verify [-f <file>] [--json]` · `nuvira audit export [-f <file>] [--out <file>]`
- **Examples:**
  ```bash
  nuvira audit verify
  nuvira audit export --out audit.cef
  ```

### 9.6 SBOM

- **Objective:** Generate/verify the CycloneDX software bill of materials.
- **Command:** `nuvira sbom [-o <out>] [--reproducible] [--json] [--verify] [--sbom <file>] [--licenses]`
- **Examples:**
  ```bash
  nuvira sbom -o sbom.json --json
  nuvira sbom --verify --sbom sbom.json
  ```

---

## 10. Collaboration — team, federation, SDK, agents

### 10.1 Team workspace

- **Objective:** Shared config + git-synced memory + review workflow for a team.
- **Command:** `nuvira team init [-r <repo>] [-b <branch>]` · `nuvira team join <repo>` · `nuvira team sync` · `nuvira team status` · `nuvira team share`
- **Examples:**
  ```bash
  nuvira team init -r git@github.com:acme/team-config.git
  nuvira team join git@github.com:acme/team-config.git
  nuvira team sync
  ```

### 10.2 Review bundles (agent PR → review → merge)

- **Objective:** Create and manage agent-produced review bundles.
- **Command:** `nuvira team review create [-f <files...>] [--provider <p>]` · `nuvira team review list [-l <n>]` · `nuvira team review show <id>` · `nuvira team review scope <id> [--project <path>]` · `nuvira team review approve <id>` · `nuvira team review request-changes <id>` · `nuvira team review reject <id>` · `nuvira team review merge <id>`
- **Examples:**
  ```bash
  nuvira team review create -f src/api.ts src/db.ts
  nuvira team review scope bundle-123 --project ~/projects/api
  nuvira team review approve bundle-123
  nuvira team review merge bundle-123
  ```

`review scope` exists for bundles written before project scoping. It records the project the bundle
belongs to **without merging files**, prints the evidence verdict, and refuses to overwrite a
different existing scope. Inconsistent evidence is allowed only as an explicit manual override.

### 10.3 Federation (remote agent instances)

- **Objective:** Connect to and run tasks on remote agent instances.
- **Command:** `nuvira federation status` · `nuvira federation start [-p <port>] [-s <secret>] [--daemon]` · `nuvira federation connect [-p <port>] [-s <secret>]` · `nuvira federation run "<task>" [-a <agent>] [-m <model>]` · `nuvira federation health` · `nuvira federation disconnect` · `nuvira federation config [--show] [--set-secret <s>] [--set-port <n>]`
- **Examples:**
  ```bash
  nuvira federation start --port 9000 --secret s3cret
  nuvira federation connect --port 9000 --secret s3cret
  nuvira federation run "run the test suite" -a builder
  ```
- **Worked example — offload a heavy build to a remote agent:**
  ```bash
  nuvira federation config --set-port 9000 --set-secret s3cret   # 1. configure the local endpoint
  nuvira federation start --daemon                               # 2. serve (detached)
  # On the remote machine:
  nuvira federation connect --port 9000 --secret s3cret          # 3. link the remote agent
  nuvira federation status                                       # 4. confirm both sides are up
  nuvira federation run "build the release artifacts" -a builder --timeout 600
  nuvira federation health                                       # 5. check latency + auth
  ```

### 10.4 A2A (agent-to-agent protocol)

- **Objective:** Discover/connect to external A2A-compliant agents and delegate tasks.
- **Command:** `nuvira federation a2a discover <url>` · `nuvira federation a2a start [-p <port>]` · `nuvira federation a2a status <url>` · `nuvira federation a2a run <url> "<task>" [-s <skill>]`
- **Examples:**
  ```bash
  nuvira federation a2a discover https://agent.example.com/.well-known/agent.json
  nuvira federation a2a run https://agent.example.com "summarize the repo"
  ```
- **Worked example — delegate to an A2A agent you found online:**
  ```bash
  nuvira federation a2a discover https://agent.example.com/agentcard.json   # 1. fetch its AgentCard (name, skills, auth)
  nuvira federation a2a status https://agent.example.com                    # 2. confirm it is healthy
  nuvira federation a2a run https://agent.example.com "write release notes" -s notes-writer
  nuvira federation a2a start --port 9500                                   # 3. also expose YOUR agent as A2A
  ```

### 10.5 Custom agents (SDK + scaffold)

- **Objective:** Scaffold and register custom agent-nuvira agents.
- **Command:** `nuvira agent create [-n <name>] [-d <desc>] [--dir <dir>]` · `nuvira agent list` · `nuvira agent info <name>` · `nuvira sdk scaffold <outDir> <agentName> [description] [-t <basic-agent|full-agent|agent-pack>] [--agent-type <type>]` · `nuvira sdk templates` · `nuvira sdk register <className> <agentType> <sourceModule> [-i <icon>]` · `nuvira sdk unregister <agentType>`
- **Examples:**
  ```bash
  nuvira agent create -n code-reviewer -d "Reviews PRs"
  nuvira sdk scaffold code-formatter CodeFormatter "Formats source code" -t full-agent
  nuvira sdk register CodeFormatter code-formatter ./agents/code-formatter.js --orchestrator-path ./src/agents/orchestrator.ts
  ```
- **First-timer details:** `sdk scaffold` takes the output directory and the class
  name positionally, and an unknown `--template` is refused with the valid list
  rather than silently falling back to a default. `sdk register` needs all three
  positional arguments in that order, and its default orchestrator path is
  `./src/agents/orchestrator.ts` — so it edits a **source checkout**, not an
  npm-installed CLI. Full guide: [docs/AGENT_SDK.md](agent-sdk.md).

---

### 10.6 SDK package info

- **Objective:** Check which SDK version is installed/available before building a
  custom agent against it.
- **Command:** `nuvira sdk info`
- **Examples:**
  ```bash
  nuvira sdk info
  ```
- **First-timer detail:** the SDK is what you import in a custom agent
  (`import { Agent } from '@agent-nuvira/sdk'`). Check the version here first — a
  mismatch between the SDK you built against and the installed CLI is the usual reason
  a custom agent fails to load.

---

## 11. CI/CD & publishing

### 11.1 Headless CI mode

- **Objective:** Structured JSON output + exit codes for pipelines in CI.
- **Command:** `nuvira ci execute "<goal>" [--github-annotations] [--timeout <s>]` · `nuvira ci check "<gate>" [-v]` · `nuvira ci review <file...> [--format <fmt>]`
- **Examples:**
  ```bash
  nuvira ci execute "fix the failing build" --github-annotations
  nuvira ci check "run tests"                     # exit 0 pass / 1 fail
  nuvira ci review src/server.ts --format json
  ```
- **Worked example — a CI gate in GitHub Actions:**
  ```yaml
  # .github/workflows/agent-check.yml
  steps:
    - run: nuvira ci check "run tests" --verbose        # exit 0 = gate passed
    - run: nuvira ci review src/ src/tests/ --format json > findings.json
    - run: nuvira ci execute "fix the findings" --github-annotations --timeout 600
  ```

### 11.2 Autonomous publish

- **Objective:** Version, build, and publish to npm & GitHub.
- **Command:** `nuvira publish [--patch|--minor|--major] [--dry-run] [--skip-tests] [--no-preflight] [--force] [--fresh] [--from <phase>] [-p <provider>]`
- **Behaviour:** The phases are deterministic — bump (with the lockfile's own version fields), regenerate any version-pinned artifacts the project declares through a `release:artifacts` npm script, commit, annotated tag, push, `npm publish`, `gh release create`. No model is consulted for any of them, so a release cannot be derailed by plan quality or provider health. A **preflight** runs first and stops the run before anything irreversible when it finds a definitive blocker (the version is already on the registry, the tag is taken, the package is `private`, no remote, the model pair does not exist when a phase would need one); a check that cannot run (offline) warns and proceeds rather than claiming to have passed. A killed run is **resumable**: the scope records its target version, `running` counts as unfinished, and a second run continues the same release instead of bumping again — `--from <phase>` starts at a given phase, `--fresh` ignores the saved run, `--force` overrides a definitive preflight blocker.
- **Examples:**
  ```bash
  nuvira publish --patch
  nuvira publish --minor --dry-run
  nuvira publish --patch --from "npm Build & Publish"   # continue an interrupted release
  nuvira publish --patch --fresh --force                 # ignore state and blockers (deliberate)
  ```

### 11.3 Release credentials

- **Objective:** Store the GitHub and npm tokens a release needs, so `nuvira publish` — and the agent's own `publish` tool — work without re-exporting them every session. Values live in the nuvira credential store (owner-only, outside the repository), never in git and never in your shell history. This is also how an agent can be handed a token and then release unattended.
- **Command:** `nuvira credentials status` · `nuvira credentials set <KEY>` · `nuvira credentials forget <KEY>` · `nuvira credentials verify`
- **Keys:** `GITHUB_TOKEN` · `GIT_USERNAME` · `NPM_TOKEN` · `NPM_REGISTRY`
- **Examples:**
  ```bash
  nuvira credentials                                            # what is set, and where each came from
  nuvira credentials set GITHUB_TOKEN                            # prompts — nothing lands in shell history
  gh auth token | nuvira credentials set GITHUB_TOKEN --stdin    # scripts/CI: value stays out of argv
  nuvira credentials verify                                      # check the tokens against GitHub & npm
  nuvira credentials forget NPM_TOKEN
  ```

### 11.4 Phase scopes (multi-goal pipelines)

- **Objective:** Create and execute an ordered multi-goal project scope.
- **Command:** `nuvira phase create [-o <file>]` · `nuvira phase execute <scope> [--non-interactive]` · `nuvira phase resume <scope>` · `nuvira phase status` · `nuvira phase list` · `nuvira phase delete <scope>`
- **Examples:**
  ```bash
  nuvira phase create -o roadmap.md
  nuvira phase execute roadmap.md --non-interactive
  nuvira phase status
  ```

---

## 12. Observability & debugging

### 12.1 Stats & cost

- **Objective:** Usage statistics and API cost tracking.
- **Command:** `nuvira stats cost [--clear]` · `nuvira stats cost bill` · `nuvira stats cost reconcile` · `nuvira stats cost reprice` · `nuvira stats history`
- **Examples:**
  ```bash
  nuvira stats cost
  nuvira stats history
  ```
- **What the cost summary means.** It reports what the ledger can EVIDENCE, in four
separate buckets, because a single number cannot express all of them: **billed**
(the provider's own figure for a call, plus list-priced calls on an account you
declared `providers.<id>.billingTier paid`), **value** (the list price of calls a
free/subscription tier absorbed — never spend), **unverified** (list-priced calls
whose tier is undeclared — shown, not claimed), and **unpriced** (no price evidence
at all: an unknown provider, or a keyless pass-through gateway whose upstream bill
this machine cannot see). There is no "total spent" line, because the ledger cannot
see a provider's invoice.
- **`stats cost bill`** asks the provider for ITS own figure, live, instead of
estimating one. It queries only the endpoints that exist and that an inference key
can actually reach: **DeepSeek** `GET /user/balance` (a **balance** — money left,
not money billed), **OpenRouter** `GET /api/v1/key` (per-key credit **usage**, all
time plus today/week/month, and the key's remaining limit), and **OpenAI**
`/v1/organization/costs` + **Anthropic** `/v1/organizations/cost_report` (a
window-scoped **spend** figure that requires an organization **admin** key; a
normal project key is refused and the report says so). Every figure is labelled by
what it is (`balance` / `spend`, `snapshot` / `all-time` / `window`) and carries
what it is **not**; currencies are never converted or mixed. Providers with no
billing API (Gemini → Cloud Billing, Bedrock → Cost Explorer, Azure → Cost
Management, Groq/Mistral/NIM/xAI) are reported as unsupported *with the reason*,
never as $0. It does not auto-reconcile — a balance is not a bill and an
organization report is not this key — so it prints the exact `reconcile` command
instead.
  ```bash
  nuvira stats cost bill                        # every configured provider
  nuvira stats cost bill --provider deepseek    # one of them
  nuvira stats cost bill --days 7 --json        # window for org cost reports
  ```
- **`stats cost reconcile`** compares that ledger to **the provider's own charge**
for a stated window — the only figure here that is actual. A window is mandatory
(default: the current calendar month; `--days`/`--since`/`--until` otherwise), the
provider id is validated, and the report gives the delta, a verdict (`match` /
`under-evidenced` / `over-recorded`) and what the gap most likely consists of. Each
check is recorded, so the Cost page can say it was checked against an invoice.
`--declare-tier` records the billing fact the invoice **proves**; the command
REFUSES a tier the invoice contradicts (declaring `free` while holding a $18.40
invoice) and will not guess one the invoice cannot settle.
  ```bash
  nuvira stats cost reconcile --provider deepseek --amount 12.34 --days 30
  nuvira stats cost reconcile -p openrouter -a 0 --since 2026-10-01 --declare-tier
  ```
- **`stats cost reprice`** repairs the rows already on disk: legacy rows priced by
the retired hardcoded table are re-priced from the one price source, and test-origin
rows (tagged `origin: test`, or carrying a fixture model id) are dropped. It is a
**dry run by default** — `--apply` writes once and keeps a `.bak` beside the ledger.
Rows that already carry a classification are never rewritten.
  ```bash
  nuvira stats cost reprice                     # show what would change
  nuvira stats cost reprice --apply             # write (a .bak is kept)
  nuvira stats cost reprice --keep-test-rows    # re-price only
  node scripts/prune-cost-ledger-rows.mjs       # the same pass, as a script
  ```

### 12.2 Conversation history

- **Objective:** Browse and search past conversations.
- **Command:** `nuvira history list [-l <n>]` · `nuvira history search "<q>" [-s]` · `nuvira history show <id>` · `nuvira history clear` · `nuvira history prune [-d <days>]` · `nuvira history reindex`
- **Examples:**
  ```bash
  nuvira history list -l 20
  nuvira history search "deploy config" --semantic
  nuvira history reindex
  ```

### 12.3 Traces (per-step reasoning)

- **Objective:** Inspect and replay every LLM call in a pipeline.
- **Command:** `nuvira trace list [-l <n>]` · `nuvira trace show <id>` · `nuvira trace replay <id> [-f]` · `nuvira trace degraded [-l <n>]` · `nuvira trace clear`
- **Examples:**
  ```bash
  nuvira trace list -l 10
  nuvira trace replay t_abc123 --full
  nuvira trace degraded               # pairs that served steps without agentic capability
  ```
- **`trace degraded`** derives, read-only, the provider × model pairs that served traced steps while **not agentic-capable**. The action log records that a provider *answered*, so such a pair books as `verified` and its Requests-panel error rate reads 0.0% even when the answer was unusable — and the log is hash-chained, so a correction cannot be appended without inventing an event. This census comes from the traces (which record the served pair per step) and writes nothing back.

### 12.4 Retrieval (vector, token-efficient context)

- **Objective:** Index a repo and semantically query it (local embeddings).
- **Command:** `nuvira retrieval index <path>` · `nuvira retrieval query "<q>" [-k <n>]` · `nuvira retrieval stats` · `nuvira retrieval clear`
- **Examples:**
  ```bash
  nuvira retrieval index ./src
  nuvira retrieval query "how is auth handled" -k 5
  nuvira retrieval stats
  ```

### 12.5 Knowledge (tag-scoped documents)

- **Objective:** Bring your own documents, give them a tag, and answer questions scoped to that tag. Documents are extracted, chunked (heading-aware for Markdown) and embedded once, so later questions retrieve the relevant passages instead of re-reading the files every turn. Retrieval is **hybrid** — vectors plus BM25 — fused by rank and capped per source document, and it keeps only passages that clear a relevance floor, so an unrelated question comes back empty rather than receiving the closest passages of a document it has nothing to do with. `query` answers "where is it mentioned"; `read` answers "what does it say" by returning a document or one section **verbatim**.
- **Command:** `nuvira knowledge add <tag> <paths...>` · `nuvira knowledge sync <tag> <paths...>` · `nuvira knowledge query <tag> "<question>" [-k <n>]` · `nuvira knowledge toc <tag> [doc]` · `nuvira knowledge read <tag> <doc> [-s <heading>]` · `nuvira knowledge remove <tag> <doc>` · `nuvira knowledge list` · `nuvira knowledge stats <tag>` · `nuvira knowledge forget <tag>`
- **In chat:** open a message with `#<tag>` (chat REPL, dashboard Chat tab, gateway channel) to pull that tag's passages into the turn — e.g. `#dheeraj-health-report what is my LDL?`. Without a leading tag nothing is retrieved and the turn is unchanged. An unknown tag suggests a near match instead of substituting another document set.
- **Examples:**
  ```bash
  nuvira knowledge add dheeraj-health-report ~/Documents/labs.pdf
  nuvira knowledge query dheeraj-health-report "what is my LDL and how do I lower it"
  nuvira knowledge sync specs ./docs/specs            # re-sync; unchanged files are not re-embedded
  nuvira knowledge toc specs                          # documents and their headings
  nuvira knowledge read specs roadmap.md -s "Q3"      # one section, verbatim
  nuvira knowledge list                               # tags, documents, chunk counts
  nuvira knowledge forget dheeraj-health-report       # remove a tag's vectors and stored text
  ```

### 12.6 Session continuity and coding sessions

- **Objective:** List/resume project-scoped chat sessions, and run durable WorkItem coding sessions.
- **Command:** `nuvira session list [--project <p>] [--since <t>] [-l <n>]` · `nuvira session summarize <id>` · `nuvira session resume [--project <p>]` · `nuvira session coding assign <title> --repo <path> [--step <kind:text>] [--check <name=command>] [--agent-runner host|docker]` · `nuvira session coding list [--state <state>]` · `nuvira session coding show <id>` · `nuvira session coding artifact <id> <sha256>` · `nuvira session coding evidence <id> [--out <path>]` · `nuvira session coding verify-evidence <bundle>` · `nuvira session coding pr <id> [--create] [--repo <owner/repo>] [--pr <number>]` · `nuvira session coding review <id> --by <reviewer> [--approve|--request-changes] [--comment <text>] [--resolve <commentId>]` · `nuvira session coding merge <id> --by <human> [--merge] [--method merge|squash|rebase]` · `nuvira session coding run <id>` · `nuvira session coding resume <id>` · `nuvira session coding cancel <id>`
- **Examples:**
  ```bash
  nuvira session list --project my-app
  nuvira session resume
  nuvira session coding assign "Fix the login race" --repo . \
    --check "test=npm test" --check "typecheck=npm run typecheck"
  nuvira session coding list --state queued
  nuvira session coding run ses_20261113100000_ab12cd34 --provider deepseek --model deepseek-flash
  nuvira session coding show ses_20261113100000_ab12cd34
  nuvira session coding artifact ses_20261113100000_ab12cd34 <sha256>
  nuvira session coding evidence ses_20261113100000_ab12cd34 --out session.evidence.json
  nuvira session coding verify-evidence session.evidence.json
  nuvira session coding pr ses_20261113100000_ab12cd34
  nuvira session coding pr ses_20261113100000_ab12cd34 --create --repo acme/widgets
  nuvira session coding review ses_20261113100000_ab12cd34 --by alice \
    --request-changes --comment "Handle the null response before retrying." \
    --path src/retry.ts --line 18
  nuvira session coding resume ses_20261113100000_ab12cd34
  nuvira session coding review ses_20261113100000_ab12cd34 --by alice \
    --approve --resolve review-1-comment-1 --resolution "covered by the new test"
  nuvira session coding merge ses_20261113100000_ab12cd34 --by alice            # dry-run
  nuvira session coding merge ses_20261113100000_ab12cd34 --by alice --merge    # commit the merge
  ```
- **Default plan:** without `--step`, a session runs `implement` then `verify`. Verification uses the repeated `--check` commands, or discovers `test`, `typecheck` and `lint` from `package.json`. Docker runs the commands against the session worktree with network disabled; `--check-runner host` is an explicit opt-out. A missing check or an implement step that changed nothing is a failure, not a pass. `--agent-runner docker` (with optional `--agent-image` and `--agent-timeout`) runs the plan/implement agent itself in a hardened container; host remains the default and a missing daemon/image is a refusal, never a host fallback.
- **Pull requests:** `session coding pr <id>` is a local dry-run that renders the exact evidence body; `--create` commits the worktree, pushes non-force and creates or updates the PR. The body cites each check and artifact by SHA-256 and is itself stored as a content-addressed artifact. An existing PR is updated only when its body carries the session marker; ownership is checked before any push. Repository hooks are disabled for the commit and push. Publishing requires `GITHUB_TOKEN` or `GH_TOKEN`, takes the session lock and moves `review_ready` to `in_review`. It does not merge; the separate human gate below does.
- **Review rounds:** `session coding review <id> --by <reviewer>` records an attributed round with the exact latest-verify check ids and an evidence digest. `--request-changes --comment "..."` adds a fix step plus a dependent verify step; `session coding resume <id>` performs the fix and re-runs checks. `--approve` requires a reviewer other than the session agent profile, an open recorded PR, a non-empty passing latest verification and `--resolve <commentId>` for every open blocking comment. `show` renders the round history and resolutions. Self-review, closed PRs, no checks, failing checks and unresolved blocking comments are refused.
- **Human merge gate:** `session coding merge <id> --by <human>` is a dry-run unless `--merge` is passed. It requires the `approved` state, an independent approval, an open managed PR, resolved blocking comments, a passing latest verification with its cited artifacts, and a human operator distinct from the session's agent profile. `--method` is `merge`, `squash` (default) or `rebase`. The merge uses the reviewed head SHA with no force and no admin bypass. A refusal leaves the record untouched; a GitHub failure restores `approved` and records `merge:failed`. The dashboard's read-only `/agent-hq` page shows the same record and the exact next command.
- **Loop discipline (X1):** a `verified:true` finish is refused while a named requirement, red check, uncovered written module or missing quickstart is outstanding; `verified:false` with `unmet[]` is the honest accepted ending. At 70% of a declared wall clock no long command starts; at 90% the turn flushes with one final step, refuses further command starts and exits. Re-reads return a diff or unchanged note (`force:true` for the full body), and an explicit request scope (`only edit …`, `scope: …`, `do not modify …`) is enforced before any write.
- **Durable records:** coding sessions live under `<data-root>/coding-sessions/<id>/` with an atomic `session.json`, a SHA-256 hash-chained `events.jsonl`, an isolated `workspace/`, and content-addressed `artifacts/`. A claim is exclusive and PID-aware; a live holder is never stolen, while a provably dead local holder is taken over. Resume reopens failed/interrupted steps but never repeats a completed step. Cancellation is cooperative at the next step boundary. Every diff, check stream and check manifest is stored by SHA-256; `session coding artifact` re-verifies the hash before returning bytes.
- **Portable evidence:** `session coding evidence <id> --out <path>` embeds the durable record, the full event timeline and every artifact's bytes in one JSON bundle; export refuses a missing or corrupt artifact. `session coding verify-evidence <path>` rechecks the bundle digest, event chain, artifact hashes, check/artifact links, latest approval evidence digest, merge authority and PR-body hash offline, with no dashboard, repository, data root or network. It reports the live GitHub PR as unverified rather than implying an online check; the digest is integrity, not authorship.

### 12.7 NLU debugging

- **Objective:** Debug how a plain-English request is understood (intent/entities/actions).
- **Command:** `nuvira nlu debug "<request>" [--llm]`
- **Example:**
  ```bash
  nuvira nlu debug "stop the dashboard" --llm
  # → intent: dashboard.stop · entities: { service: dashboard }
  ```

### 12.8 Intent routing (plain-English → CLI)

- **Objective:** Resolve a plain-English ask into the exact `nuvira` command(s) to run —
  including the clarifying question when an ask is ambiguous (e.g. verified list vs
  send-by-name mapping). This is the machine-readable surface the agent itself uses
  to execute requests (see §15).
- **Command:** `nuvira intent resolve "<ask>" [-j]`
- **Examples:**
  ```bash
  nuvira intent resolve "stop the dashboard"
  # → intent: dashboard.stop → nuvira dashboard stop
  nuvira intent resolve "add Rahul mobile +919876543210 to whatsapp"
  # → ⚠ AMBIGUOUS — ask which:
  #     • verified list (triggers the agent)  → nuvira config gateway allow whatsapp user 919876543210
  #     • send-by-name mapping                → nuvira whatsapp contact add Rahul 919876543210
  nuvira intent resolve "run the eval suite" -j   # machine-readable JSON for automation
  ```

### 12.9 Code map

- **Objective:** Symbol map of a project — functions/classes/methods with line numbers.
- **Command:** `nuvira code-map [--json]`
- **Example:**
  ```bash
  nuvira code-map --json
  ```

### 12.10 Tool registry

- **Objective:** Inspect the agent's tool-calling surface, and install the optional dependency a shipped-but-optional tool needs.
- **Command:** `nuvira tools list` · `nuvira tools show <tool>` · `nuvira tools toolsets [-e <name>] [-d <name>]` · `nuvira tools optional` · `nuvira tools install [name] [--package-only]`
- **Examples:**
  ```bash
  nuvira tools list
  nuvira tools show gateway_send
  nuvira tools toolsets -e web

  nuvira tools optional          # which shipped tools need an extra dependency, and whether it is installed
  nuvira tools install browser   # installs playwright + the chromium binary, then RE-PROBES the tool
  ```
- **First-timer detail:** some tools are OPTIONAL by design so a fresh clone does not pay
  for a heavy download. `browser` is the current one: it needs the `playwright` package *and* a
  one-time chromium download (~150 MB), which is why `tools install` runs both steps and then
  verifies with the tool's OWN availability check — a successful install command is not reported
  as success on its own. `--package-only` skips the binary download if you want to do it later
  (`npx playwright install chromium`).

---

### 12.11 NLU learnings — the corrections the agent has learned

- **Objective:** See (and if needed forget) the routing corrections learned from
  **confirmed** misreadings — i.e. the agent improving itself from your actual usage.
- **Command:** `nuvira nlu learnings [--json] [--forget <id>]`
- **Examples:**
  ```bash
  nuvira nlu learnings                   # learned corrections
  nuvira nlu learnings --json
  nuvira nlu learnings --forget <id>     # drop one that is wrong
  ```
- **First-timer detail:** only **confirmed** misreadings are learned — the agent does
  not retrain itself off a guess. If it has learned something wrong, `--forget` is how
  you undo it; `nuvira nlu` is the sibling surface for debugging a single phrase.

### 12.12 Intent eval — how good is plain-English → CLI routing?

- **Objective:** Measure the intent router (deterministic rules vs semantic matching)
  over a labelled corpus, including novel phrasings, instead of trusting an impression.
- **Command:** `nuvira intent eval [--json]`
- **Examples:**
  ```bash
  nuvira intent eval
  nuvira intent eval --json
  ```
- **First-timer detail:** this is the scorecard for the §15 design below. Run it after
  changing routing rules — a phrase that used to resolve can regress silently
  otherwise, and this is the only thing that catches it.

### 12.13 Surface parity — prove every surface behaves the same

- **Objective:** Check that the same request produces the same experience on **chat,
  execute, dashboard chat, the gateway and subagents** — and that the code still agrees
  with the architecture the project claims. The requirement is only real if a capability
  cannot land on one surface and quietly miss the other four.
- **Command:** `nuvira parity` · `nuvira parity surfaces` · `nuvira parity debt` · `nuvira parity matrix` · `nuvira parity faults` · `nuvira parity run`
- **Examples:**
  ```bash
  nuvira parity                 # summary of the subcommands
  nuvira parity surfaces        # the registry vs the real import graph
  nuvira parity debt            # the anti-silo ratchet (exit 1 on drift)
  nuvira parity matrix          # every capability × surface, and any unproven claim
  nuvira parity faults          # the declared faults, and what each one proves
  nuvira parity run             # drive ALL five surfaces and report the verdict
  ```
- **Faults:** `nuvira parity faults` lists every fault the harness can inject — the
  protocol is `NUVIRA_INJECT_FAULT=<site>:<kind>[:<times|all>[:<tool>]]`, e.g.
  `provider:error:all` for a backend that fails every call, `tool:error:read_file` for
  one tool, `ipc:error` for a forked child that dies. It is off by default (with the
  variable unset nothing is wrapped), every message says the fault was injected, and a
  declaration that cannot be parsed throws rather than running unfaulted. The same
  declaration works outside the harness — `nuvira chat "…"` with it set runs a real
  turn against a broken dependency on purpose. Under a fatal fault the surfaces are
  judged on whether the failure was REPORTED, not on identical wording.
- **First-timer detail:** `surfaces`, `debt` and `matrix` read the repository's own
  `src/` import graph and exit non-zero when it drifts, so they work as a gate in a
  script or CI. `run` is the real thing: it drives each surface's own turn code (the
  real chat engine, dashboard console, gateway handler, execute command and a forked
  child) against a loopback stub provider in an isolated profile — no network, no real
  API key, no effect on a running dashboard or gateway. It drives three scenarios: a
  plain turn, a tool call that works, and a tool call that FAILS — the last one because
  a surface can agree that a tool ran while disagreeing about whether it worked, and an
  outcome that is merely absent would otherwise read as agreement too. The same drivers
  and the same scenario list back the parity test suite, so the CLI verdict and CI
  cannot disagree.

### 12.14 Hooks (declarative lifecycle rules, no-code)

- **Objective:** Attach a rule to nuvira's own lifecycle seams — `before_tool_call`,
  `after_tool_call`, `failed_tool_call`, `on_session_end` — without running any
  third-party code. A hook is DATA, not code: its only possible actions are `deny`
  (stop a call), `notify` (log a line) and `scan-args` (run the local secret scanner
  over a call's arguments/result, optionally denying on a hit). Same contract, same
  `<config-dir>/hooks.json`, as the dashboard's **Agent Management → Hooks** page.
- **Command:** `nuvira hooks list` · `nuvira hooks add --id … --label … --event … --action …` · `nuvira hooks remove <id>` · `nuvira hooks enable <id>` · `nuvira hooks disable <id>`
- **Examples:**
  ```bash
  nuvira hooks list                        # built-in + user hooks, with state
  nuvira hooks enable builtin-block-rm-rf  # turn a built-in ON (persists it)
  nuvira hooks add --id no-force-push --label "No force push" \
    --event before_tool_call --action deny \
    --tool run_terminal --arg "command=*git push --force*" --reason "no force push"
  nuvira hooks disable no-force-push
  nuvira hooks remove no-force-push        # remove a user hook
  ```
- **Starter set:** four built-in hooks ship **DISABLED** (block `rm -rf`, block writes
  that contain a secret, flag secrets in terminal commands, log failed tool calls).
  `enable` writes one into `hooks.json` so the runtime enforces it. See `docs/HOOKS.md`.

### 12.15 Rate a turn (the label the harness cannot derive)

- **Objective:** Tell the harness whether the last turn was actually what you wanted.
  Every other signal nuvira has is *derived* from what the run did (a tool ran, a plan
  step closed, an honesty flag fired); only you know whether the work was right. That
  makes your verdict the one input the harness cannot compute — and, because the derived
  correction signal can only ever produce negatives, the only source of a POSITIVE label.
- **Command:** `nuvira rate <good|bad> [--trace <id>]` · `nuvira rate --list` · `nuvira rate --stats` · `nuvira rate --explain <id>` · `nuvira rate --export [path] [--format json|csv]` · `nuvira rate --import <file>` · `nuvira rate --merge <file> [--replace]`
- **Examples:**
  ```bash
  nuvira rate good                 # the last turn was what you wanted
  nuvira rate bad                  # it was not
  nuvira rate bad -t t_abc123      # rate a specific turn (`nuvira trace list`)
  nuvira rate --list               # recent verdicts
  nuvira rate --stats              # labels, class balance, per-pair record, fit status
  nuvira rate --explain t_abc123   # one trace: its features, its label, the fitted P(accepted)
  nuvira rate --export corpus.json # ship the labelled corpus for offline fitting
  nuvira rate --export corpus.csv  # CSV (or --format csv); no path prints to stdout
  nuvira rate --import corpus.json # merge a corpus collected on another machine
  nuvira rate --merge corpus.json  # reconcile against local labels (keeps local on a conflict)
  nuvira rate --merge corpus.json --replace   # let the incoming label win
  ```
- **Explain:** `--explain <id>` audits ONE turn — the features the fit derives for it, its
  label (or an honest `unrated`), and the fitted `P(accepted | features)`. It uses the same
  `featuresFromTrace` the fit uses, so the audit cannot disagree with the model. Read-only.
- **Export:** `--export` writes the SAME rows a fit here reads (the labelled turns, with
  their features and provenance), so nothing is lost in the hand-off. JSON keeps the full
  structure; CSV is the flat form (`traceId,provider,model,at,accepted,source,` + one column
  per feature). With no path it prints to stdout to be piped.
- **Import:** `--import` merges an exported corpus (JSON or CSV, auto-detected) back in,
  deduped by trace, so re-importing the same file is idempotent. The merged rows are read by
  the fit alongside your own. The dashboard Trace tab has the same Export/Import controls.
- **Merge:** `--merge` reconciles against your LOCAL labels and reports conflicts (a trace you
  label differently). By default the LOCAL label is kept; `--replace` lets the incoming label
  win (it rewrites the local trace/corpus row, so it must be asked for).
- **Fit offline:** `node scripts/fit-acceptance.mjs corpus.csv` runs the SAME deterministic
  fit on an exported file and prints the model — no live store, no network. It produces the
  identical coefficients the live `--stats`/`model explain` show.
- **Seeding the floor:** `node scripts/seed-acceptance.mjs [count]` reports how far you are
  from 20 labels (with ≥5 of each class) and lists recent UNRATED turns with the exact
  `nuvira rate … -t <id>` command for each. It rates nothing — the label must be yours.
- **What it writes:** the verdict on the turn's reasoning trace (`userVerdict`, with its
  source) and, when that turn delivered an authored file, a label on the matching row of
  the quality corpus. The dashboard's **Trace tab** has the same control (👍/👎).
- **What it does to routing (Bundle 36):** a **rejection** also corrects the ROUTER — it
  applies the deferred `userAccepted: false` delta to the bandit arm that served the turn
  (`provider`/`model` at that complexity), exactly as the derived correction already did,
  and exactly once per trace (re-rating cannot double-count). An **acceptance** moves no
  bandit arm: the turn was already recorded as its own outcome, so a 👍 adds no new
  observation. So a 👎 changes what the agent tries next, not only what it records.
  **Measure it:** `node scripts/measure-bandit-correction.mjs [n]` runs the real bandit
  maths on a controlled sequence and shows a rejected arm's θ dropping turn by turn
  (and the brake it applies to an arm that keeps being credited).
- **What it does NOT do:** the FITTED quality model routes nothing, and no score is
  derived from the label. `--stats`/`--export` collect a dataset so a measured quality
  signal can be fit to labelled turns; a turn nobody rated stays unlabelled, because
  reading silence as acceptance would fabricate the positive class instead of measuring
  it. See `docs/DESIGN_CAPABILITY_BY_MEASUREMENT.md` §8.
  (For trajectory ratings in the older store, use `nuvira feedback` — §7.3.)
- **Other label sources:** behaviour is also inferred when you do not rate — a near-verbatim
  **re-ask** or a **hand-edit** of the delivered file is a derived rejection, and an untouched
  file you then **reference** (without reporting a regression) is a derived acceptance. These
  carry `source: 'derived'` and are recorded on the same trace/corpus rows.
- **Where it is read:** `nuvira model explain` prints the pair's rated record and the fitted
  `P(accepted | features)` read-only (§5.4). `nuvira doctor` reports fit readiness as an
  advisory check. The fit is not used for routing and refuses below 20 labelled turns.
- **Full walkthrough:** `docs/ACCEPTANCE.md` covers the whole workflow — rate, infer, fit,
  export, import/merge, and fit offline — in one place.

### 12.16 Decisions (the must-ask choices, kept as project artifacts)

- **Objective:** When the agent cannot proceed without YOUR decision it calls `ask_user`. That
  question and your answer used to live only in the turn's transcript — close the terminal and
  the decision was gone. Now a genuine, shown ask is recorded as a **project artifact** you can
  go back through and revise.
- **Command:** `nuvira decisions [--dir <path>] [--for <text>] [--limit <n>] [--json]` ·
  `nuvira decisions show <id> [--json]` · `nuvira decisions revise <id> --answer <text> [--note <text>]`
- **Examples:**
  ```bash
  nuvira decisions                        # every decision recorded for this project
  nuvira decisions --for "database migration"   # decisions relevant to a new ask
  nuvira decisions show dec-123-abc       # the full record, incl. its history
  nuvira decisions revise dec-123-abc --answer "Postgres" --note "needed JSONB"
  ```
- **What it writes:** `<project>/.nuvira/decisions.jsonl` (one JSON record per decision,
  append-only, the machine-readable source of truth) and a generated
  `<project>/.nuvira/DECISIONS.md` a person can read — `.nuvira/` is gitignored, so a decision
  log never dirties a repo. A revised decision keeps its **previous answer in the history**, so
  a choice that changed is documented rather than overwritten.
- **What it does NOT do:** it is never a SUBSTITUTE for asking — nothing here suppresses an
  `ask_user` call or answers one; it records what was asked and answered. An **unattended**
  default (no human reachable) is an ASSUMPTION and is **not** recorded as a decision. Every
  write is best-effort and **redacts obvious secrets** (keys, tokens, `password:`/`api_key:`
  values) before touching disk.
- **Reading it back:** `--for "<ask>"` ranks recorded decisions by shared significant tokens
  (no model, no phrase list), so a later, related turn can be shown what was already decided.
  A turn with an attached project ALSO reads this back automatically: when the ask shares a
  significant token with a recorded decision, up to 3 are injected as an explicitly-labelled
  **`[Previously decided …]`** context block. This is **advisory only** — the block says a
  changed situation may still ask, and nothing suppresses an `ask_user`; it exists so a settled
  question is not re-asked, not to make the agent silent. It is inert when nothing matches (a
  turn with no related decision is byte-identical to one from a build without this), and it is
  **off under a test runner** unless `NUVIRA_DECISION_LOG=on`.
- **Dashboard:** the **Decisions** page (`/decisions`) shows the same store for the selected
  workspace — list, search with `--for`, and revise inline — reading the same
  `.nuvira/decisions.jsonl` via `GET /api/decisions` and `POST /api/decisions/revise`.
- **Measure the read-back:** `node scripts/measure-decision-recall.mjs` runs the real built
  `recallDecisionBlock` over a throwaway project and reports which related asks get a block and
  which unrelated asks stay inert (measured 4/4 and 3/3). It does NOT measure the real-world
  re-ask rate — that needs labelled sessions.

---

## 13. Cache, checkpoints & sandbox

### 13.1 Workspace checkpoints

- **Objective:** Put a bad batch of edits back. A checkpoint copies the project's FILES (not the
  agent's step state) at one moment; `restore` rewrites the recorded files from that copy. Use it
  before a risky batch when the work is not committed — `git checkout --` has nothing to restore yet.
- **Command:** `nuvira checkpoint create [label] [--dir <path>]` · `nuvira checkpoint list [--all] [--json]` · `nuvira checkpoint show <id> [--json]` · `nuvira checkpoint restore <id|latest> [--clean --yes] [--dry-run] [--force]` · `nuvira checkpoint delete <id>` · `nuvira checkpoint prune [--keep <n>]`
- **Examples:**
  ```bash
  nuvira checkpoint create before-refactor
  nuvira checkpoint restore latest --dry-run   # what would change, nothing touched
  nuvira checkpoint restore latest             # recorded files go back; NEW files stay
  nuvira checkpoint restore latest --clean --yes  # also delete files created since
  ```
- **First-timer detail:** content is stored once and shared, so a second checkpoint of an
  unchanged tree costs only the files that changed. Files over the per-file cap (default 2 MB) are
  listed as **skipped** when the checkpoint is created — a restore will not recreate them, and the
  command says so rather than silently rolling back a partial tree. `--clean` deletes files, which
  is the one part of a rollback no checkpoint undoes, so it needs `--yes`.

### 13.2 Inference cache

- **Objective:** Show or clear cached inference responses. Answers are cached per WORKSPACE
  (the project folder they are about), so `stats` names each folder and `clear` can drop one:
  when a project changes and an ask replays an old answer, only that project's answers are stale,
  and clearing everything would discard answers that are still correct.
- **Command:** `nuvira cache stats` · `nuvira cache clear [workspace] [--unscoped]`
- **Examples:**
  ```bash
  nuvira cache stats                # entries by provider AND by project folder
  nuvira cache clear ~/code/my-app  # drop only that project's cached answers
  nuvira cache clear --unscoped     # answers cached with no folder attached
  nuvira cache clear                # everything
  ```
- **First-timer detail:** a low `clear <workspace>` count is not a failure — the folder you named
  is matched EXACTLY, so a parent directory never clears a subdirectory's answers. The dashboard's
  **Admin → Response Cache** section lists the same buckets with a Clear button.

### 13.3 Docker sandbox

- **Objective:** Isolate code execution in Docker containers.
- **Command:** `nuvira sandbox status` · `nuvira sandbox config [--enable|--disable] [--memory <m>] [--cpu <n>] [--timeout <s>] [--network <on|off>]` · `nuvira sandbox images` · `nuvira sandbox run "<cmd>" [--image <img>] [--project <p>]` · `nuvira sandbox cleanup`
- **Examples:**
  ```bash
  nuvira sandbox status
  nuvira sandbox config --enable --memory 2g --cpu 2
  nuvira sandbox run "npm test" --project my-app
  nuvira sandbox cleanup
  ```

---

## 14. Terminal surfaces — control and work

Two terminal surfaces exist, and they answer different questions. The **Terminal Control Center**
(`nuvira tcc`) is the read-first control plane: what exists, what ran, what needs a human, and a
delegated way to act on it. The **Workbench** (`nuvira workbench`) is the working surface: chat,
execute, transcript, changes and live steering. Neither owns data; both project records the CLI
already writes. The dashboard remains the visual surface and is unchanged by either.

| You want to… | Use |
|---|---|
| See project state, runs, reviews, models, cost without running four commands | `nuvira tcc` |
| Approve a review, install a template, queue guidance — with the exact command shown first | `nuvira tcc`, then `a1`, `a2`, … |
| Talk to the agent, run a goal, watch a plan, inspect a diff | `nuvira workbench` |
| Paste a run id into a bug report | `nuvira workbench --print --json`, `nuvira tcc --print --json` |
| Browse charts, tables and the full admin UI | `nuvira dashboard` |

### 14.1 Terminal Control Center (TCC) — one frame over the project

**Objective:** see where the project stands — plan steps, open sessions, recent runs and their
guidance receipts — without running four commands and joining them by hand. Read views are
projections of the records the CLI already owns; mutating actions are delegated to the real CLI,
never reimplemented in the TCC. Every status is a word (`RUNNING`, `BLOCKED`, `COMPLETED`) so it
reads correctly with NVDA / JAWS / VoiceOver, and every frame states the project it is operating on
before it shows a row.

**Command:**

```bash
nuvira tcc                           # Command Center frame for the current project
nuvira tcc --page executions         # the run ledger
nuvira tcc --page reviews            # this project's review queue
nuvira tcc --page models             # model availability registry
nuvira tcc --page lifecycle          # saved phase scopes
nuvira tcc --page marketplace        # built-in and installed workflow templates
nuvira tcc --page quality            # cost ledger and learned-pattern quality
nuvira tcc --page programs           # planned / unavailable
nuvira tcc --page grid               # planned / unavailable
nuvira tcc --project ../other-repo    # resolve a named project instead of cwd
nuvira tcc --page reviews --json     # stable frame shape for scripts and parity tests
```

**Example:**

```bash
nuvira tcc --page home --print
```

On a terminal, `nuvira tcc` opens a numbered session — type a row number to go deeper, `b` to go
back (the same frame is re-rendered), `r` to re-read the current frame from disk, `q` to quit.
Home carries **Browse all pages**, a numbered chooser for every read surface below, so no page is
reachable only by remembering a flag.

- **Models** is the global availability registry: verified, unverified, unavailable and parked
  counts per provider. Routing reads the same evidence; opening the page never probes a provider.
- **Lifecycle** renders the saved phase scopes in `~/.nuvira/phases` and their real phase records.
  It is not a synthetic Phase 5 lifecycle graph, and it says so.
- **Marketplace** lists the built-in and installed workflow templates from the same local catalog
  `workflow` and `marketplace` read. Install is the real `marketplace install` command, confirmed;
  the TCC has no second installer. Registry trust/quarantine metadata is not recorded locally yet,
  so the page does not pretend to show it.
- **Cost and learning** projects the existing cost ledger and learned-pattern decay evidence. The
  Phase 9 acceptance, gate-precision, cost-per-accepted-change and p50/p95 read model does not exist
  yet, so those numbers are not synthesized.
- **Programs** and **Agent Grid** have no runtime in this build. They render zero rows and an explicit
  planned/unavailable note — never fixture programs, nodes or leases.

Open a run to see its **guidance receipts**: how many were received, applied and are still open,
plus each receipt's status and decision. `r` re-reads them, and after a delegated action the parent
frame is re-read before the result is shown — so Back never shows a stale "did it queue?" view.
Executions also carries a **review queue** row; open it to see this project's bundles, their files
and comments. Approve, request changes and merge are offered only when valid, printed as the exact
`team review` command, confirmed, and run in the resolved project. Bundles created before project
scoping have no recorded project. They appear as separate **UNSCOPED** rows — never as this
project's bundles — with the evidence checked against the resolved project. Open one to see its
files and evidence, then explicitly assign it with a confirmed `team review scope` command.
Inconsistent evidence is named as a manual override rather than hidden. The automatic backfill
still refuses to guess:

```bash
npm run backfill:reviews            # dry-run: report what is uniquely provable
npm run backfill:reviews -- --apply # write only those unique matches
```

The backfill checks each candidate project against the bundle's paths and contents. A bundle is
adopted automatically only when **exactly one** project is consistent; zero or multiple matches stay
unscoped, so the queue never offers a merge against an unproven tree.

When an execution has a linked reasoning trace, its detail includes a **Trace replay** row. Open it
to read the recorded LLM calls and loop events — status, latency, tokens and prompt digest — without
re-executing anything. The link is shown only when the trace is unambiguous: the run id equals the
trace id, or exactly one stored trace matches the run's project, normalized goal and start window.
`r` re-reads the replay. The dashboard's Execution page uses the same matcher for the selected Run
Timeline entry, so the two surfaces cannot disagree about which trace belongs to a run.

The header is resolved by the Phase 1 **Context Registry**: explicit `--project`, then a TCC
selection, an attached project, the git root of cwd, and last-used. `org` and `program` are never
inferred from a path, and a missing explicit project is an error rather than a fallback to another
tree. The same resolver now scopes `state`, `plan`, `execute` and dashboard chat turns, so a project
is identified the same way on every surface. Actions run in the resolved project, not necessarily
the shell's cwd.
Actions are listed under the frame and run as `a1`, `a2`, …: the session prints the **exact command**
and its risk first, asks for confirmation when the descriptor requires it, and runs the real CLI in a
child process — so command policy, RBAC and audit still apply. `--rich` opts into the Ink rendering
of the same frames (actions stay in the linear view). Off a terminal, or with `--print`, one frame is
emitted; bare `nuvira` still prints help on a non-interactive terminal.

#### 14.1.1 The nine pages

| Page | `--page` | Reads | Notes |
|---|---|---|---|
| Home | `home` | the frame index, resolved context, task/guidance/notification counts | **Browse all pages** is numbered, so nothing is flag-only |
| Executions | `executions` | the run ledger, guidance receipts, a review-queue row, trace replay when linked | open a run to see received/applied/open guidance |
| Reviews | `reviews` | this project's bundles, their files and comments | legacy bundles appear as separate **UNSCOPED** rows |
| Models | `models` | the global availability registry — verified, unverified, unavailable, parked | never probes a provider; routing reads the same evidence |
| Lifecycle | `lifecycle` | saved phase scopes in `~/.nuvira/phases` and their real records | not a synthetic Phase 5 graph, and it says so |
| Marketplace | `marketplace` | built-in and installed workflow templates | install delegates to the real command |
| Cost and learning | `quality` | the cost ledger and learned-pattern decay evidence | Phase 9 metrics are named as missing, never invented |
| Programs and triggers | `programs` | nothing — no runtime in this build | zero rows, explicit planned state |
| Agent Grid | `grid` | nothing — no runtime in this build | zero rows, explicit planned state |

#### 14.1.2 Session keys

| Key | Effect |
|---|---|
| `1`…`9` | open that row in the current frame |
| `a1`, `a2`, … | run action N (the Actions section lists them) |
| `b` | back — the stored parent frame is reprinted byte-for-byte |
| `r` | re-read the current frame from disk |
| `?` | print the keymap |
| `q` | leave |

#### 14.1.3 Delegated actions and risk classes

Every action is a descriptor generated from the live command tree plus curated metadata: an id, an
argv template, a risk class, whether confirmation is required, and where its data comes from. The
four risk classes are `read`, `local-write`, `external` and `destructive`.

| Action | Risk | What it runs |
|---|---|---|
| Show project state | `read` | `state` — plan, sessions, debt, git drift |
| Run the configuration doctor | `read` | `doctor` |
| Show the model availability registry | `read` | `models status` |
| Show saved phase scopes | `read` | `lifecycle status` |
| Search the marketplace | `read` | `marketplace search <term>` |
| Show the cost ledger | `read` | cost ledger read |
| Show learned-pattern quality | `read` | `learn quality` |
| Install a workflow template | `external` | `marketplace install <name>` |
| Queue guidance for this run | `local-write` | steering inbox write |
| Approve / request changes / assign scope / merge | `local-write` | `team review …` |

Placeholders are filled one value at a time before anything runs, and a blank answer cancels the
action with "nothing ran". After a delegated action the parent frame is re-read **before** the result
is shown, so Back never displays the pre-action snapshot.

#### 14.1.4 Context resolution

The header always names the project before any row is shown, resolved by the Phase 1 Context
Registry in this order: explicit `--project`, then a TCC selection, then an attached project, then the
git root of the current directory, then last-used. `org` and `program` are never inferred from a path,
and a missing explicit project is an error rather than a silent fallback to another tree. The same
resolver scopes `state`, `plan`, `execute` and dashboard chat turns, so every surface answers "which
project?" identically.

#### 14.1.5 Accessibility and remote use

No alt-screen, no cursor addressing: each frame appends, which is what makes it readable in order by
NVDA, JAWS, VoiceOver and Orca. Every status is a word (`RUNNING`, `BLOCKED`, `COMPLETED`) and colour
is never the only carrier. Navigation is a typed number, so it survives SSH and tmux where arrow keys
and clipboard may not. `--print` emits exactly one frame for a non-interactive reader; `--json` emits
the same frame as stable data for scripts and parity tests.

#### 14.1.6 Limits worth stating

- **No runtime, no synthetic data.** Programs and Agent Grid show zero rows until Phase 6/11 write
  records. A "planned" state is a state, not a placeholder dataset.
- **No second installer, no second queue.** Install runs `marketplace install`; guidance goes to the
  durable steering inbox; reviews run `team review`. If an action cannot be expressed as an existing
  command, it is not added to the TCC.
- **Certification is not the same as testing.** `npm run a11y:tcc` proves the frames are well-formed;
  the release gate in `docs/TCC_ACCESSIBILITY_CERTIFICATION.md` stays **OPEN** until a human records a
  screen-reader session.

---

### 14.2 Workbench — the persistent terminal workspace

**Objective:** keep navigation, chat, execute, project read pages, quality evidence and a paged
transcript in one terminal surface without starting a nested application or inventing a second queue.
The Workbench composes the existing engines: chat calls `ChatCommand.answerOnce`, Execute calls the
shared `runLoopExecutor`, read pages project the records the CLI already owns, and changes come from
structured `edit:diff` / `git:diff` events. The dashboard and the direct `chat`, `execute`, `tcc` and
`dashboard` commands are unchanged.

**Command:**

```bash
nuvira workbench                         # Home (navigation focus; Chat is one selection away)
nuvira workbench --page chat              # open directly into the chat workspace
nuvira workbench --page quality           # real cost/learning evidence, read-only
nuvira workbench --project ../other-repo  # explicit project; a mismatch is refused
nuvira workbench --session <id>           # continue a display-transcript session
nuvira workbench --print                  # one linear accessible snapshot and exit
nuvira workbench --print --json           # same snapshot as deterministic JSON for scripts/tests
nuvira workbench --accessible             # typed linear navigation (no alt-screen or cursor input)
nuvira workbench --export-evidence prg-notes --out /tmp/prg-notes.json  # one-shot evidence copy
nuvira workbench --run <graphId>          # one run's ordered receipt (implies --page lifecycle)
```

**Examples:**

```bash
nuvira workbench --page chat
nuvira workbench --page home --print
nuvira workbench --print --json --page quality
nuvira workbench --export-evidence prg-notes     # same stable digest as the Programs row
nuvira workbench --run <graphId> --print         # the receipt as one accessible snapshot
```

On a terminal, the left navigation never unmounts. `Tab` switches between navigation and the
workspace, `↑/↓` selects, `Enter` opens/sends, `Ctrl+K` opens the provider-backed palette, and `Esc`
returns to navigation. In Chat, `PgUp` loads the earlier transcript page, empty `Enter` (or `Ctrl+V`)
opens the Change Inspector for the latest structured change, and `?` shows the keymap. Every status is
a word (`RUNNING`, `COMPLETE`, `FAILED`, `QUEUED`, `PLANNED`, `UNAVAILABLE`), so it remains usable
without colour. On `Programs`, `↑/↓` selects a row and `Ctrl+E` exports its evidence bundle after a
`y` confirmation; the accessible surface accepts `export <programId>`. Both write the same stable
digest the row shows, and neither claims or merges. `Programs` is first-class and honestly shows zero
rows / `UNAVAILABLE` until Phase
6/11 records exist; Quality is read-only and never synthesizes a metric.

On Execute, type a goal and press `Enter` to start a Workbench-owned run through the shared loop
executor. The board shows only events that engine emitted: plan mutations, tool lifecycle, progress,
structured changes and findings. `Tab` cycles the one visible projection (`LIVE`, `PLAN`, `CHANGES`,
`FINDINGS`) instead of stacking every detail under the run, so future guidance, receipts and timeline
views do not shrink the live workspace. `Ctrl+X`, or `Ctrl+C` while the Execute page is focused,
requests cancellation; direct `nuvira execute` and dashboard jobs are never claimed by this registry.
The accessible surface accepts `execute <goal>` for the same owned registry.

`Ctrl+G` queues guidance for the active owned run through the durable steering inbox; its receipt
says the safe point rather than claiming immediate injection. Shell tools (`run_terminal`/`run_cli`)
produce `VERIFY` receipts with command, outcome, duration, exit code when the tool reports one, and
the changed files seen at that point. `Ctrl+R` opens the `ACT` pane; choose an action, then `y` to
confirm. Review create/approve/merge are descriptors from the Action Registry and run as real
`nuvira team review …` child commands, so existing policy, RBAC and audit still apply. `Ctrl+E`
exports the run as JSONL plus a support bundle under `.nuvira/workbench/exports/`.

#### 14.2.1 The eleven pages

| Page | `--page` | What it shows |
|---|---|---|
| Home | `home` | continue/quick actions, then signals; every action opens a page or a command |
| Chat | `chat` | the conversation, tool and change rows, paged transcript, Change Inspector |
| Execute | `execute` | Workbench-owned runs: plan, live activity, changes, findings, guidance |
| Projects | `projects` | the resolved project and the known projects the CLI can open |
| Programs | `programs` | zero rows and `UNAVAILABLE` until Phase 6/11 records exist |
| Agents | `agents` | the installed agents/capabilities the CLI already reads |
| Reviews | `reviews` | this project's review queue, read-only here; actions are in Execute |
| Lifecycle | `lifecycle` | Phase 5 runs from the control service — status, committed stages, definition identity and attributed cost, with `NOT RECORDED` when no ledger row exists; `--run <graphId>` shows one run's ordered receipt. Saved phase scopes stay in a separate legacy group; read-only |
| Quality | `quality` | cost and learning evidence, read-only, no synthesized metric |
| Marketplace | `marketplace` | built-in and installed workflow templates |
| Settings | `settings` | session rules, including the **Active model** row |

#### 14.2.2 Keys

| Key | Effect |
|---|---|
| `Tab` | switch focus between navigation and the workspace |
| `↑` / `↓` | select a navigation item |
| `Enter` | open the item in navigation; send in a composer; with an empty Chat composer, open the Change Inspector |
| `Esc` | return to navigation, or close the overlay in front of you |
| `Ctrl+K` | provider-backed palette (pages, projects, runs, commands, then sessions/reviews/agents) |
| `PgUp` | load the earlier transcript page |
| `Ctrl+V` | open the latest structured change |
| `Ctrl+G` | queue guidance for the active owned run |
| `Ctrl+P` | pause or resume the active owned run at a safe point |
| `Ctrl+R` | open the `ACT` pane (Action Registry descriptors) |
| `Ctrl+X` | cancel the active owned run (also `Ctrl+C` while Execute is focused) |
| `Ctrl+E` | export the run as JSONL plus a support bundle |
| `?` | keymap |

#### 14.2.3 Chat and the model pin

`/model` in the Chat composer opens the model list; `/model <n>` pins the nth entry and `/model auto`
returns to routing. The list contains **only pairs the registry can route** — the same source and
scoring the dashboard's chat picker uses — so choosing one is a promise, not a preference. A pinned
turn runs under a strict model scope: if that pair cannot serve the turn, the turn fails naming the
pair instead of quietly substituting a cheaper model. The pin is **session-scoped in memory**, like
the dashboard's picker: opening the Workbench never changes what `nuvira chat` or `nuvira execute`
use elsewhere, and a new Workbench starts on Auto. `Settings` shows the current line, and
`Ctrl+E`/`--print` show it in the snapshot.

#### 14.2.4 Execute and live steering

The Execute composer starts a run through the shared `runLoopExecutor`; the board shows only events
that engine emitted. `Tab` cycles the one visible projection (live, plan, changes, findings,
guidance, actions) instead of stacking every detail under the run. Pause holds the live turn at its
next safe point and resume continues **that same turn** — it never starts a second one. Guidance
queued with `Ctrl+G` lands in the durable inbox and the receipt names the safe point where it can be
applied; while a run owns the engine, a typed line goes to that inbox rather than being refused and
discarded. A run's final line names the run id, so `nuvira trace show <id>` and the TCC show the same
record.

#### 14.2.5 Changes and the Change Inspector

Change rows come from structured `edit:diff` and `git:diff` events, never from parsing prose. `Enter`
on an empty Chat composer (or `Ctrl+V`) opens the inspector for the latest change: files, hunks and
the run that produced them. `PgUp` pages back through the display journal, which is append-only and
holds 20 turns / 200 events per page. The journal is display history, not run state — deleting it
does not change what a run did.

#### 14.2.6 The accessible twin

`--accessible` renders the same controller and page models as numbered text, with the same data:

```bash
nuvira workbench --accessible
```

Typed commands there: a page number or id, `execute <goal>`, `pause`, `resume`, `model`, `model <n>`,
`model auto`, `find <term>`, `r` to refresh, `q` to quit; on the Chat page `:earlier`, `:q` and
`:quit`. A pending `ask_user` question is answered by number through the same text surface, so it
never deadlocks a screen reader.

#### 14.2.7 Boundaries

- The dashboard and the direct `chat`, `execute`, `tcc` and `dashboard` commands are unchanged; the
  Workbench composes their engines rather than replacing them.
- It never owns a run started by `nuvira execute` or by a dashboard job, and those surfaces never
  claim a Workbench-owned run.
- An explicit `--project` that does not match the resolved tree is refused, not coerced.
- `--print` and `--json` are the testable surface: one snapshot, deterministic, no alt-screen.

#### 14.2.8 If something looks empty

| Symptom | Cause | Fix |
|---|---|---|
| Programs/Quality show zero rows | no Phase 6/9/11 records exist yet | that is the honest state, not a bug |
| `/model` lists one line or none | no pair is verified routable | `nuvira doctor` to verify pairs |
| Page says `UNAVAILABLE` | the backing runtime is not built | check `docs/MASTER_PLAN_ENHANCE_PHASE5_PHASE11.md` |
| A pinned run failed naming the pair | the pin cannot serve the turn | `/model auto`, or pick another pair |

---

## 15. Appendix — every top-level command at a glance

```
nuvira admin         governance policy, RBAC roles, cron jobs
nuvira chat          interactive chat with the agent
nuvira edit          AI-assisted file editing
nuvira plan          implementation plan for a task
nuvira config        config get/set/list, secret vault, gateway transports & policies
nuvira cache         inference cache stats / clear
nuvira checkpoint    snapshot a project's files, and roll a batch of edits back
nuvira models        list models, refresh/status/unblock/watch registry
nuvira execute       multi-agent pipeline execution
nuvira run           run a shell command
nuvira workflow      workflow templates (list/run/search/install/publish)
nuvira whatsapp      WhatsApp bridge (pair/status/contacts/contact)
nuvira plugins       plugin discovery
nuvira learn         self-improvement (stats/patterns/lessons/optimize/gc)
nuvira init          scaffold a project
nuvira stats         usage stats + cost
nuvira history       conversation history (list/search/show/prune/reindex)
nuvira skill         compiled skills (list/show/run/compile/gc/clear)
nuvira skills        community skills hub (search/install/update/list)
nuvira gateway       multi-channel gateway (status/send/send-media/alias/delivery/start/stop)
nuvira model         provider/model switching, auto-routing explain, bandit/ml/quota
nuvira benchmark     standardized model benchmarks
nuvira eval          evaluation framework (improvement measurement)
nuvira sandbox       Docker isolation for code execution
nuvira doctor        diagnostic checks + auto-fix
nuvira memory        memory store (stats/optimize/prune/summarize/facts/backend)
nuvira dashboard     web dashboard (start/stop)
nuvira agent         custom agent scaffolding
nuvira federation    remote agents + A2A protocol
nuvira team          team workspace + review bundles
nuvira sdk           custom agent SDK
nuvira provider      provider list/health
nuvira security      PII / injection / dangerous-code scanning
nuvira audit         tamper-evident audit verify/export
nuvira sbom          CycloneDX software bill of materials
nuvira feedback      feedback record/list/stats/clear
nuvira intent        plain-English → CLI routing (resolve an ask into the command(s) to run)
nuvira nlu           NLU intent debugging
nuvira code-map      project symbol map
nuvira tools         tool registry + toolsets
nuvira parity        surface-parity harness (surfaces/debt/matrix/run)
nuvira session       project-scoped session continuity
nuvira marketplace   community plugins & workflow templates
nuvira mcp           MCP server management (list/connect/call/install/serve)
nuvira ci            headless CI/CD mode (execute/check/review)
nuvira publish       autonomous version/build/publish
nuvira phase         multi-goal phase scopes
nuvira retrieval     vector retrieval (index/query/stats/clear)
nuvira trace         reasoning-trace capture/replay
nuvira continuity    session snapshots + semantic recall (list/clear)
nuvira resume        continue an unfinished turn from its checkpoint (list/run)
nuvira bedrock       AWS Bedrock onboarding (setup/status/test)
nuvira credentials   release tokens (status/set/forget/verify)
nuvira website       open the project site (capabilities/commands/docs/setup)
nuvira rate          rate the last turn (the label a quality signal is fit to)
nuvira decisions     the must-ask decisions recorded for this project (list/search/revise)
```

---

## 16. Agent-Nuvira as your operator — plain English → CLI

Your idea is exactly right, and the groundwork already exists. The goal: **a user should
never need to remember any of the commands above — they describe the outcome in plain
English and Agent-Nuvira performs it.**

### What already exists today

1. **A unified CLI** — every capability is one `nuvira` subcommand with stable argument
   shapes (this document proves the surface is enumerable and well-described).
2. **A tool registry** — `nuvira tools list` shows the agent's own tool-calling surface, and
   `nuvira mcp serve` can expose those tools to other agents. The same pattern applies in
   reverse: the CLI *is* a tool surface the agent can call.
3. **The dashboard Task Console + Gateway ops** already run `nuvira` commands as a real
   subprocess from the GUI (`nuvira eval run`, `nuvira gateway start`, …).
4. **RBAC + audit + redaction** already gate every sensitive write (`gateway.manage`,
   `skill.remove`, audit chain, secret redaction) — so an agent executing CLI commands
   inherits the same guardrails.

### The piece to build: a command-routing layer

Give the agent a single tool, e.g. `run_cli`, that takes a **structured intent** rather
than a raw string:

```
User: "Add Rahul's mobile +919876543210 to WhatsApp"
  └─ run_cli({ platform: "whatsapp", action: "add_contact", id: "919876543210",
              name: "Rahul", list: "verified" })
       → nuvira config gateway allow whatsapp user 919876543210
```

The routing layer's job is to map the ask to **one of the two contact lists** — and to
**ask for clarity when the answer is ambiguous** (exactly as you said):

| User says | Correct command | Why |
|---|---|---|
| "Add Rahul to WhatsApp" (vague) | **ask**: "trigger access (he can message the bot) or just send-by-name?" | ambiguous — two lists |
| "Let Rahul message the bot / respond to Rahul" | `nuvira config gateway allow whatsapp user 919876543210` | verified list (trigger) |
| "Let me send messages to Rahul by name" | `nuvira whatsapp contact add Rahul 919876543210` | send-by-name mapping |
| "Block Rahul" | `nuvira config gateway disallow whatsapp user 919876543210` | verified list |
| "Stop dashboard / kill it / bounce it" | `nuvira dashboard stop` | one intent, many phrasings |
| "Start/stop the gateway" | `nuvira gateway start` / `nuvira gateway stop` | trivial mapping |
| "Enable FAISS memory" | `nuvira memory backend --check` → then enable vector backend | diagnostics first |
| "Set up Telegram support" | `nuvira config gateway set telegram` (wizard) → `nuvira gateway start` | multi-step flow |
| "Schedule the nightly build" | `nuvira admin cron add nightly-build "0 3 * * *" build --channel slack:ops` | cron intent |
| "Is this prompt safe?" | `nuvira security scan --prompt "<text>" --json` | security intent |
| "Clear the chat history" | `nuvira history clear` | destructive → confirm |
| "Index the repo for search" | `nuvira retrieval index ./src` | retrieval intent |
| "Install the git-release skill" | `nuvira skills install git-release` | skills intent |

### What exists today (this is now built)

- **`nuvira intent resolve "<ask>"`** — the router. Resolves a plain-English ask into the
exact `nuvira` command(s), extracts entities (phone/name/target/platform), fills manifest
placeholders, and flags ambiguity. Try it:
  ```bash
  nuvira intent resolve "stop the dashboard"                       # → nuvira dashboard stop
  nuvira intent resolve "add Rahul mobile +919876543210 to whatsapp"  # → ⚠ AMBIGUOUS (two options)
  nuvira intent resolve "run the eval suite" -j                    # machine-readable
  ```
- **`run_cli` agent tool** — the agent itself can execute: in `nuvira chat` / `nuvira execute`
(and the dashboard chat, same engine), the model resolves the ask and runs the command.
Ambiguous asks route through `ask_user`; destructive intents need explicit confirmation.
- **Dashboard chat short-circuit** — the Chat page resolves each message against the
manifest BEFORE the agent: a confident command shows a ⚡ Run-this-command card (no model
turn for deterministic tasks like "stop the dashboard"), ambiguous asks show their two
options as choices, and everything else flows to the agent normally.
- **The manifest** — `src/resources/command-manifest.json`, the machine-readable twin of
this document: ~70 intents with aliases, objective, command template, args, RBAC level,
and confirmation flag. Ambiguity pairs (verified list vs send-by-name) are first-class
via `resolutions[]` so the agent asks instead of guessing.

### Design

The router pipeline: (1) alias match with word-boundary + stop-word filtering (distinctive
words only, so "what is allowed" can't match "what is the meaning of life"), (2) entity
extraction, (3) tie-break toward the more specific and the unambiguous match ("remove from
the verified list" resolves straight to `disallow`; only vague asks get the question),
(4) placeholder fill with E.164 normalization, (5) mask sender ids in the result. Extend
it by adding an entry to the manifest (aliases + command + args) and a row to the matching
section of this document — the router picks it up automatically.

### Guardrails to bake in

- **Confirm before destructive/system-level actions** (stop, publish, clear, disallow,
  remove, shutdown) — even when the wording sounds casual ("bounce the dashboard" still
  confirms).
- **RBAC is non-negotiable** — route through `guardRbacAction` so a viewer can't stop the
  gateway or grant trigger access.
- **Never echo full numbers/secrets** — reuse `maskSenderId` in the agent's reply so the
  outcome report shows `91***`, not the raw number.
- **Dry-run by default** for anything multi-step (e.g. Telegram setup) — show the plan,
  let the user approve, then execute.

---

## 13. Durable lifecycle runs & governance

A lifecycle is an explicit graph of stages and gates. Its run state lives beside the graph, so a
blocked or interrupted run can be inspected, waived, resumed, and delivered as evidence without
re-deriving what happened. Governance is the authority half: who approved, which key signed it, and
what a capability is allowed to do. Commands here are deliberately dry by default; a write names a
person and is recorded.

### 13.1 Compile and verify a lifecycle

- **Objective:** Turn a JSON definition into a deterministic graph and pin it in a lockfile; verify
  refuses a definition that changed without its lock changing.
- **Command:** `nuvira lifecycle compile <definition> [--lock <file>] [--json]` ·
  `nuvira lifecycle verify <definition> [--lock <file>]`
- **Examples:**
  ```bash
  nuvira lifecycle compile lifecycle.json --lock lifecycle.lock.json
  nuvira lifecycle verify lifecycle.json --lock lifecycle.lock.json
  ```

### 13.2 Run and recover

- **Objective:** Run a compiled lifecycle with explicit stage bindings, or resume from the durable
  checkpoint. An unbound stage fails the run; a required gate blocks; `--shadow` records what would
  have blocked without stopping.
- **Command:** `nuvira lifecycle run [<definition>] --goal <text> (--bind <stage>=<command|agent:instruction> | --pack <ref> [--adapter-registry <path>]) [--dir <path>] [--isolate|--no-isolate] [--shadow] [--resume] [--json]` ·
  `nuvira lifecycle recover <definition> [--bind ...] [--dir <path>] [--dry-run] [--json]`
- **Examples:**
  ```bash
  nuvira lifecycle run lifecycle.json --goal "ship the parser" \
    --bind implement="agent:write the parser" --bind test="npm test"
  nuvira lifecycle recover lifecycle.json --bind test="npm test" --dry-run
  nuvira lifecycle runs --json
  ```

### 13.3 Evidence, attachment and the merge check

- **Objective:** Build a verifiable manifest from a run, post it once to a GitHub pull request, and
  answer whether that PR has a settled delivery. `merge-check` exits 1 on an incomplete run, failed
  verification, a pending outbox entry, or a delivery naming another PR.
- **Command:** `nuvira lifecycle evidence <definition> [--out <file>] [--verify <manifest>] [--json]` ·
  `nuvira lifecycle attach <definition> --pr <number> [--repo <owner/repo>] [--by <name>] [--dry-run]` ·
  `nuvira lifecycle merge-check <definition> --pr <number>` ·
  `nuvira lifecycle outbox <definition> [--settle <id> --by <name>] [--note <text>]`
- **Examples:**
  ```bash
  nuvira lifecycle evidence lifecycle.json --out evidence.json
  nuvira lifecycle evidence lifecycle.json --verify evidence.json
  nuvira lifecycle attach lifecycle.json --pr 42 --by ada
  nuvira lifecycle merge-check lifecycle.json --pr 42
  nuvira lifecycle outbox lifecycle.json
  ```
- **Safety boundary:** `attach` needs a token with pull-request write access and posts one comment
  keyed by a stable evidence fingerprint, so retries do not duplicate it. It settles the outbox only
  after GitHub accepts the comment. It does **not** create a GitHub check run or configure branch
  protection; a repository must require `merge-check` in CI for the gate to block a merge.

### 13.4 Inspect runs, failures and legacy state

- **Objective:** Read a run's definition/lock identity, signed compiled-definition snapshot,
  committed stages, gates, waivers, artifact hashes, declared capability versions and per-attempt
  model cost; filter runs by definition/version; measure §17.3 latency, rate and cost metrics from the
  recorded receipts; query the ordered event receipt with
  retry/skip/refusal/waiver comparison plus attempt, skip and waiver lineage; replay the recorded
  identity, snapshot and decisions and report mismatches; list the cross-run waiver queue with
  pending, active, expired and non-waivable findings; list the failure matrix and its recovery
  actions; map pre-versioning state onto the current checkpoint contract.
- **Command:** `nuvira lifecycle runs [graphId] [--dir <path>] [--artifact <hash>] [--definition <id>] [--definition-version <version>] [--definition-hash <hash>] [--snapshot <hash>] [--json]` ·
  `nuvira lifecycle queue [--dir <path>] [--json]` ·
  `nuvira lifecycle events <graphId> [--dir <path>] [--type <prefix>] [--stage <id>] [--index <list>] [--limit <n>] [--json]` ·
  `nuvira lifecycle metrics [--dir <path>] [--since <iso>] [--json]` ·
  `nuvira lifecycle replay <graphId> [--dir <path>] [--json]` ·
  `nuvira lifecycle failures [--json]` ·
  `nuvira lifecycle migrate <definition> [--dry-run|--apply] [--json]`
- **Examples:**
  ```bash
  nuvira lifecycle runs
  nuvira lifecycle runs --definition acme.delivery --definition-version 2.1.0
  nuvira lifecycle runs --snapshot <hash>
  nuvira lifecycle queue
  nuvira lifecycle queue --json
  nuvira lifecycle events <graphId>
  nuvira lifecycle events <graphId> --type gate --stage verify
  nuvira lifecycle events <graphId> --index 4,7
  nuvira lifecycle metrics
  nuvira lifecycle metrics --since 2026-01-01 --json
  nuvira lifecycle replay <graphId>
  nuvira lifecycle replay <graphId> --json
  nuvira lifecycle runs <graphId> --artifact <hash>
  nuvira lifecycle failures
  nuvira lifecycle migrate lifecycle.json --apply
  ```
- **Waiver queue:** `queue` classifies every blocked finding under the project from its run receipt:
  `pending`, `waived`, `expired`, `not-waivable` or `no-finding`, with the run, stage, boundary,
  handler, finding id, reason and existing waiver. It is read-only; granting still happens through
  `lifecycle waive` or the selected run in Lifecycle Studio, where one finding, one approver and one
  expiry are recorded as a signed artifact.
- **Metrics:** `metrics` computes §17.3 from the same recorded runs. Compile latency comes from
  `run:started.compileMs`, gate latency from `gate:evaluated.ms`, block rate from terminal runs,
  attachment success from the evidence outbox, resume success from recorded skips, duplicate work
  from repeated stage completions, and cost per completed run from attributed spend. Each carries `n`
  or its denominator. Overhead, false-positive rate, escaped defects and shadow-to-enforce promotion
  print `NOT MEASURED` with the reason: no receipt supports them, so they are never `0`. `--since`
  filters by recorded update time; `--json` is the stable report shape.
- **Event explorer:** `events` reads the same `inspectLifecycleRun` view as Lifecycle Studio. The
  summary counts retries (stage starts after the first), skipped-stage records, gate refusals and
  waivers, and prints the exact receipt indexes behind each summary/stage count. `--index` accepts
  those indexes (for example `--index 4,7`) so an aggregate can be expanded without guessing.
  `--type` accepts an exact type or a prefix such as `gate:`, and `--stage` scopes to one stage. A
  waiver is counted separately from the refusal it answers. `--limit` bounds output only; the summary
  still describes the full receipt. Artifact lines name the declared producer
  (`capabilityId@capabilityVersion (trust)`) when the envelope records one. `runs` prints the run's
  attributed model cost, each attempt's cost and the stages with no metered row; `events` prints the
  cost on the completion/failure receipt it belongs to. A stage or run with no attributed ledger row
  says `NOT RECORDED` — absence is not `$0`. The receipt
  also carries `artifact:produced` and `artifact:captured` events with the artifact hash,
  so an artifact can be traced to the stage that wrote it. The first `run:started` event carries the
  compiled lock and the hash of the signed compiled-definition snapshot; every stage artifact cites
  that snapshot as its first input. `runs` prints the definition/lock named by the receipt, the
  snapshot hash and whether the artifact index records it, and any disagreement with the checkpoint
  or lockfile, rather than filling it in from the graph id. `--definition`, `--version`,
  `--definition-hash` and `--snapshot` filter the run list; they do not apply when a graph id is
  supplied.
- **Replay check:** `replay` reads the same `inspectLifecycleRun` view and re-derives definition/lock
  identity, the compiled-definition snapshot, status, completed and skipped stages, the current
  block, artifact hashes, gate verdicts and waivers from the event receipt. The identity check
  compares the receipt's lock with the lock pinned in the checkpoint/lockfile; a missing or different
  lock is a finding, not a value filled in from the graph id. `definitionArtifact` compares the
  snapshot hash with the vault index, and `definitionReceipt` compares it with the
  `artifact:produced` event; a hash present in only one place is a mismatch. Replay exits 1 on any mismatch or integrity issue; it never rewrites the
  checkpoint or calls a model. A prior block is history once a later terminal event supersedes it,
  so a successful resume is not reported as currently blocked. The artifact check compares event
  hashes with the vault index; it does not re-hash blobs, so `lifecycle evidence --verify` remains the
  byte-level check. Lifecycle Studio renders the same checks and issues.

### 13.5 Waive one finding, transport one patch

- **Objective:** Record a named, scoped, expiring waiver for the exact finding that blocked a run;
  open the worktree patch a run recorded and check whether it applies from its base commit.
- **Command:** `nuvira lifecycle waive <graphId> --by <name> --reason <text> --expires <iso> [--finding <id>]` ·
  `nuvira lifecycle patch <graphId> --artifact <hash> [--check] [--into <path>] [--diff]`
- **Examples:**
  ```bash
  nuvira lifecycle waive <graphId> --by ada --reason "accepted residual risk" \
    --expires 2026-12-01T00:00:00Z
  nuvira lifecycle patch <graphId> --artifact <hash> --check
  nuvira lifecycle patch <graphId> --artifact <hash> --into ../clean-copy
  ```
- **Safety boundary:** only `policy` and `evidence` refusals are waivable; a missing input is fixed,
  not approved past. A waiver is a signed artifact naming one finding and an expiry, not a setting.

### 13.6 Pause and cancel

- **Objective:** Ask a live run to stop at its next stage boundary. Pausing keeps the checkpoint
  resumable; cancelling is terminal.
- **Command:** `nuvira lifecycle pause <graphId> --by <name> [--reason <text>]` ·
  `nuvira lifecycle cancel <graphId> --by <name> [--reason <text>]`
- **Examples:**
  ```bash
  nuvira lifecycle pause <graphId> --by ada --reason "check the generated migration"
  nuvira lifecycle cancel <graphId> --by ada --reason "superseded by the new graph"
  ```

### 13.7 Approval keys and the approver registry

- **Objective:** Generate a personal ed25519 key, sign a short-lived approval assertion, and manage
  the public keys that constitute the governance trust root.
- **Command:** `nuvira governance keygen --out <dir> [--name <base>]` ·
  `nuvira governance approve --principal <name> --action <action> --subject <subject> --key <private.pem>` ·
  `nuvira governance approvers list` ·
  `nuvira governance approvers add --principal <name> --key <public.pem> [--role owner|admin] [--bootstrap]`
- **Examples:**
  ```bash
  nuvira governance keygen --out ~/.nuvira/keys --name ada
  nuvira governance approvers add --principal ada --key ~/.nuvira/keys/ada.pub --bootstrap
  nuvira governance approve --principal ada --action role-change \
    --subject 'grant:bob:operator' --key ~/.nuvira/keys/ada.pem --out approval.json
  nuvira governance approvers list --json
  ```

### 13.8 RBAC role changes

- **Objective:** Grant or revoke a role. Owner changes require a second owner's signed assertion, so
  one compromised key cannot promote itself.
- **Command:** `nuvira governance role list` ·
  `nuvira governance role grant <user> <role> [--approval <assertion>] [--actor <name>]` ·
  `nuvira governance role revoke <user> [--approval <assertion>] [--actor <name>]`
- **Examples:**
  ```bash
  nuvira governance role list
  nuvira governance role grant bob operator
  nuvira governance role grant bob owner --approval approval.json
  nuvira governance role revoke bob
  ```

### 13.9 Capability autonomy

- **Objective:** Inspect or change what a capability may do. Promotion needs evidence and, for
  `enforce`/`autonomous`, an owner signature; demotion and revocation never need approval because
  reducing authority is always safe.
- **Command:** `nuvira governance autonomy status [--capability <id>] [--json]` ·
  `nuvira governance autonomy promote --capability <id> --to <level> --trust <tier> [--runs <n>] [--escapes <n>] [--human-audit] [--approval <assertion>]` ·
  `nuvira governance autonomy demote --capability <id> --to <level> --reason <text>` ·
  `nuvira governance autonomy revoke --capability <id> --reason <text>`
- **Examples:**
  ```bash
  nuvira governance autonomy status
  nuvira governance autonomy promote --capability lifecycle.run --to enforce \
    --trust official --runs 20 --escapes 0 --human-audit --approval approval.json
  nuvira governance autonomy demote --capability lifecycle.run --to observe --reason "regression"
  nuvira governance autonomy revoke --capability lifecycle.run --reason "incident"
  ```

### 13.10 Verify the governance record

- **Objective:** Verify and read the hash-chained governance events; a broken chain is reported at
  the exact entry rather than silently accepted.
- **Command:** `nuvira governance audit [--json]`
- **Examples:**
  ```bash
  nuvira governance audit
  nuvira governance audit --json
  ```

### 13.11 Sign, run, promote and transport a lifecycle pack

- **Objective:** Publish a lifecycle as a signed package — a definition plus declared adapter
  bindings — install it only against a trust anchor supplied out of band, run it with the project's
  adapter declarations, promote it to `enforce` only with a signed time-boxed approval from keys the
  organization lists as trusted, and move it between machines as one verifiable bundle. A refused
  install is quarantined, a revocation is read by install, run and promotion, a signed revocation
  list carries those decisions to another machine, and a signed audit document records the method's
  history under the policy it ran with. Fleet report identity and freshness are the same section's
  read-only counterpart: sign a report with an enrolled machine key, then compare carried reports
  against a verified reference.
- **Command:** `nuvira lifecycle pack sign <dir> [--signing-key <path>] [--out <path>] [--json]` ·
  `nuvira lifecycle pack install <dir> [--dir <path>] [--trusted-key <path>] [--json]` ·
  `nuvira lifecycle pack list [--dir <path>] [--json]` ·
  `nuvira lifecycle pack show <namespace>/<name>@<version> [--dir <path>] [--json]` ·
  `nuvira lifecycle pack approve <ref> --by <name> --expires <iso> [--signing-key <path>] [--out <path>] [--json]` ·
  `nuvira lifecycle pack promote <ref> --approval <file> --trusted-key <path> [--dir <path>] [--json]` ·
  `nuvira lifecycle pack revoke <ref> --by <name> --reason <text> [--dir <path>] [--json]` ·
  `nuvira lifecycle pack revocations list [--dir <path>] [--json]` ·
  `nuvira lifecycle pack revocations export --out <file> [--organization <name>] [--signing-key <path>] [--dir <path>] [--json]` ·
  `nuvira lifecycle pack revocations import <file> --trusted-key <path> [--dir <path>] [--json]` ·
  `nuvira lifecycle pack revocations status [--organization <name>] [--dir <path>] [--json]` ·
  `nuvira lifecycle fleet identity init [--out <path>] [--json]` ·
  `nuvira lifecycle fleet enroll --machine <name> --public-key <path> --by <name> [--organization <name>] [--dir <path>] [--json]` ·
  `nuvira lifecycle fleet revoke --machine <name> --by <name> --reason <text> [--dir <path>] [--json]` ·
  `nuvira lifecycle fleet trust [--dir <path>] [--machine-trust <file>] [--json]` ·
  `nuvira lifecycle fleet report --machine <name> --out <file> [--organization <name>] [--signing-key <path>] [--dir <path>] [--json]` ·
  `nuvira lifecycle fleet status <dir> [--organization <name>] [--reference <file> --trusted-key <path>] [--roster <file>] [--dir <path>] [--machine-trust <file>] [--max-staleness-hours <n>] [--report-interval-minutes <n>] [--strict] [--json]` ·
  `nuvira lifecycle pack trust [--dir <path>] [--json]` ·
  `nuvira lifecycle pack audit export --out <file> [--format <json|jsonl|csv>] [--organization <name>] [--signing-key <path>] [--dir <path>] [--json]` ·
  `nuvira lifecycle pack audit verify <file> --trusted-key <path> [--json]` ·
  `nuvira lifecycle pack audit diff <before> <after> --trusted-key <path> [--json]` ·
  `nuvira lifecycle policy show [--dir <path>] [--json]` ·
  `nuvira lifecycle pack export <ref> --out <file> [--dir <path>] [--json]` ·
  `nuvira lifecycle pack import <file> --trusted-key <path> [--dir <path>] [--json]` ·
  `nuvira lifecycle run --pack <ref> --goal <text> [--adapter-registry <path>] [--shadow] [--dir <path>] [--json]`
- **Examples:**
  ```bash
  nuvira lifecycle pack sign ./acme-secure-api --signing-key ~/.nuvira/keys/lifecycle-signing.pem
  nuvira lifecycle pack install ./acme-secure-api \
    --trusted-key ./ci/lifecycle-signing.pub.pem
  nuvira lifecycle run --pack acme/secure-api@1.0.0 --goal "threat-model the new upload path"
  nuvira lifecycle pack approve acme/secure-api@1.0.0 --by Dheeraj --expires 2026-11-25T00:00:00Z
  nuvira lifecycle pack promote acme/secure-api@1.0.0 \
    --approval .nuvira/lifecycle-packs/acme/secure-api/1.0.0/promotion.approval.json \
    --trusted-key ./ci/approver.pub.pem
  nuvira lifecycle pack revoke acme/secure-api@1.0.0 --by Dheeraj --reason "bad reviewer adapter"
  nuvira lifecycle pack revocations list
  nuvira lifecycle pack revocations export --out ./revocations.json --organization acme \
    --signing-key ~/.nuvira/keys/lifecycle-signing.pem
  nuvira lifecycle pack revocations import ./revocations.json --trusted-key ./ci/lifecycle-signing.pub.pem
  nuvira lifecycle pack revocations status --organization acme
  nuvira lifecycle fleet identity init --out .nuvira/fleet-machine.key
  nuvira lifecycle fleet enroll --machine build-07 \
    --public-key .nuvira/fleet-machine.key.pub.pem --by Dheeraj --organization acme
  nuvira lifecycle fleet report --machine build-07 --out .nuvira/fleet/reports/build-07.json \
    --signing-key .nuvira/fleet-machine.key
  nuvira lifecycle fleet status .nuvira/fleet/reports --dir . --reference ./revocations.json \
    --trusted-key ./ci/lifecycle-signing.pub.pem --roster .nuvira/fleet/roster.json
  nuvira lifecycle fleet trust
  nuvira lifecycle fleet revoke --machine build-07 --by Dheeraj --reason "laptop returned"
  nuvira lifecycle pack trust
  nuvira lifecycle policy show
  nuvira lifecycle pack audit export --out ./pack-audit.json --organization acme \
    --signing-key ~/.nuvira/keys/lifecycle-signing.pem
  nuvira lifecycle pack audit verify ./pack-audit.json --trusted-key ./ci/lifecycle-signing.pub.pem
  nuvira lifecycle pack export acme/secure-api@1.0.0 --out ./secure-api.bundle.json
  nuvira lifecycle pack import ./secure-api.bundle.json --trusted-key ./ci/lifecycle-signing.pub.pem
  ```
- **Safety boundary:** the signature covers the manifest plus the **compiled** definition identity,
  so a shuffled definition keeps one digest and an edited file is refused. Install requires an
  ed25519 anchor (`--trusted-key` or `NUVIRA_LIFECYCLE_TRUST_KEYS`) and refuses the key embedded in
  `pack.sig`; no anchors means no install, never a silent integrity-only fallback. A published
  `id@version` is immutable: the same digest is a no-op, a different digest is refused, so bump the
  version. Bindings are adapter ids only; `run --pack` resolves them through
  `.nuvira/lifecycle-adapters.json` (or `--adapter-registry`) and refuses an undeclared id by name,
  so a pack cannot smuggle in a command line. `intake` is built in and cannot be bound; `verify` has
  no built-in implementation here, so a pack must name the project's verifier or the run fails at
  that stage. `--bind` cannot be combined with `--pack`. An unpromoted pack runs at `shadow`;
  `enforce` needs `pack promote` with a signed, anchored, unexpired approval bound to the pack digest,
  **and** a `.nuvira/lifecycle-trust.json` that lists both the publisher key and the approval key as
  `org` — a `community` or unlisted key is refused, and an absent policy trusts nobody. A lapsed
  approval reads back as `shadow`. `pack revoke` appends to a local log; install, run and promote
  refuse the pack afterwards. Nothing propagates on its own: `pack revocations export` signs the log
  and `pack revocations import` verifies that signature against an anchor before appending, so an
  edited list is refused, a list below the sequence this machine already imported is refused as
  stale, a second different list at a verified sequence is refused as a fork, and a consecutive list
  with the wrong parent is refused as a rewritten chain. A list that skips sequences is accepted (a
  full list may carry every record). A list exported in the future beyond a five-minute skew allowance
  is refused, not treated as fresher. `fleet report` writes a machine's claim; `fleet identity
  init`/`enroll` bind a machine name to a local ed25519 key, and `fleet report --signing-key` signs
  the claim. `fleet status` verifies reports against `.nuvira/fleet-machines.jsonl`; once that registry
  exists, an unsigned, unenrolled, revoked, ambiguous or tampered report reads `unknown`, never
  `current`. The registry is an operator-recorded local trust decision, not the remote `G2.1`
  enrollment/heartbeat service, and coverage/missing machines are printed with every answer. The
  `/fleet` dashboard page renders the same read-only projection. `pack revocations status`
  prints the local sequence, digest, age and `fresh|stale|unknown`; `policy` resolves the freshness
  fields, with `requireFreshForPromote` defaulting to false until a fetch loop exists. Install scans the pack's structure and embedded shell payloads and records any finding with
  the quarantine record. Promotion and
  runs also read `.nuvira/lifecycle-policy/{org,project,user}.json` plus the pack's signed `policy`
  block: a lower layer may tighten the activation ceiling, reviewer count, allowlists and mode set,
  but an explicit attempt to weaken a higher layer is refused with the field and the layer that
  already required more. `pack audit export` signs one document of installs, promotions, expiries,
  revocations, quarantine, trust and policy; `pack audit verify` recomputes the digest before
  checking the signature and requires an anchor. `--format jsonl|csv` projects that document, and
  `pack audit diff <before> <after>` verifies both before reporting what changed. A bound adapter must
  declare `networkHosts`/`dataClasses` when the policy restricts them, and a declared value outside the
  allowlist refuses the run.

### 13.12 Ship the policy as a signed bundle

- **Objective:** Move the layered lifecycle policy (platform > org > project > user > package) to
  other machines as ONE signed, sequenced artifact, so every machine installs the same policy text
  and the same resolved snapshot instead of hand-copying JSON. The bundle is digest-chained: each
  export names its parent, so a skipped sequence is accepted but an edited, forked or rewritten
  chain is refused. `status` answers the question a hand-copied layer cannot — whether the files on
  disk still match the bundle that was installed.
- **Command:** `nuvira lifecycle policy bundle <export|verify|import|status>`
  - `export --organization <name> --out <file>` — sign the current org/project/user layers.
  - `verify <file>` — check the signature, the layer digests and the resolved snapshot against an anchor.
  - `import <file>` — verify, then install the layers if the sequence continues this machine's cursor.
  - `status` — report drift between the on-disk layers and the installed signed bundle.
- **Examples:**
  ```bash
  nuvira lifecycle policy bundle export --organization acme --out policy.bundle.json
  nuvira lifecycle policy bundle verify policy.bundle.json --trusted-key ~/.nuvira/policy-anchor.pub
  nuvira lifecycle policy bundle import policy.bundle.json --trusted-key ~/.nuvira/policy-anchor.pub
  nuvira lifecycle policy bundle status
  ```
- **Safety boundary:** The signing key comes from `--signing-key` or `NUVIRA_LIFECYCLE_SIGNING_KEY`;
  with neither, export refuses rather than writing an unsigned bundle. `import` never trusts a
  self-signed bundle on its own — it verifies first and refuses a stale sequence, a fork at a
  verified sequence, or a consecutive bundle whose parent is not the cursor. A bundle can only
  tighten policy: the layer rules that forbid weakening a higher layer still apply after install.

### 13.13 Move signed fleet reports without a server

- **Objective:** Distribute machine reports (see `fleet report`) as a digest-addressed set that any
  host can pull, verify and replay — no fleet server required. `publish` writes `head.json` plus
  `objects/<digest>.json`; `pull` verifies the head against an out-of-band distribution key and then
  downloads every report the head names; `watch` repeats the pull on an interval; `service` wraps
  that loop as a supervised process so a machine keeps receiving reports across reboots.
- **Command:** `nuvira lifecycle fleet transport <publish|pull|watch|verify|service>`
  - `nuvira lifecycle fleet transport publish <dir>` — write a head and the objects for a directory of signed reports.
  - `nuvira lifecycle fleet transport pull <url>` — verify the remote head and download every digest-addressed report.
  - `nuvira lifecycle fleet transport watch <url>` — pull on an interval (`--interval-seconds`, default 900), retrying transient failures.
  - `nuvira lifecycle fleet transport verify <file>` — verify a local `head.json` against an out-of-band key.
  - `nuvira lifecycle fleet transport service` — the service family for the watcher loop:
    `nuvira lifecycle fleet transport service install` installs it as a supervised unit,
    `nuvira lifecycle fleet transport service status` prints attempt health,
    `nuvira lifecycle fleet transport service restart` restarts it, and
    `nuvira lifecycle fleet transport service uninstall` removes it.
- **Examples:**
  ```bash
  nuvira lifecycle fleet transport publish .nuvira/fleet-reports --out dist/fleet
  nuvira lifecycle fleet transport verify dist/fleet/head.json --trusted-key ~/.nuvira/fleet-anchor.pub
  nuvira lifecycle fleet transport pull https://example.internal/fleet --trusted-key ~/.nuvira/fleet-anchor.pub
  nuvira lifecycle fleet transport watch https://example.internal/fleet --interval-seconds 300 \
    --state-file .nuvira/fleet-watch.state.json
  nuvira lifecycle fleet transport service install
  nuvira lifecycle fleet transport service status
  ```
- **Safety boundary:** A head is only accepted when its signature verifies against the anchor you
  pass; the reports it names are addressed by digest, so a substituted object fails verification
  instead of being installed. `watch` holds a lock file, so a second watcher for the same state is
  refused rather than doubling the pull loop, and `--fail-after` stops a service-mode loop that
  cannot reach the remote instead of retrying forever.

---

### 13.14 Capability packages — install, approve, check and run

- **Objective:** Install a capability package's declared version into `.nuvira/capabilities` after
  strict validation, approve it by name, enable it, and ask the runtime gate whether one call is
  allowed. An upgrade or a rollback clears the approval, because the approval names a version and
  its bytes; re-hashing is what makes "the approved bytes" a fact rather than a remembered label.
  `check` and `run` are the enforcement points: `run` executes only a command the manifest
  declares, with no shell, in the workspace, with a scrubbed environment, a timeout and an output
  cap.
- **Command:** `nuvira lifecycle capability install --dir <dir> [--json]` ·
  `nuvira lifecycle capability upgrade --dir <dir> [--json]` ·
  `nuvira lifecycle capability list [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability inspect [--pkg-version <version>] [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability approve --by <name> [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability enable [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability disable [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability rollback [--to <version>] [--backup <path>] [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability export [--signing-key <path>] [--out <path>] [--json]` ·
  `nuvira lifecycle capability import <bundle> [--trusted-key <path>] [--allow-unsigned] [--json]` ·
  `nuvira lifecycle capability uninstall [--pkg-version <version>] [--purge] [--force] [--json]` ·
  `nuvira lifecycle capability check (--command <cmd> | --read <path> | --write <path> | --host <host> | --secret <name> | --mcp <name>) [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability diff [--from <version>] [--to <version>] [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability entrypoint --kind <kind> [--dir <dir>] [--json]` ·
  `nuvira lifecycle capability run --command <cmd> [--arg <arg>] [--cwd <path>] [--timeout <ms>] [--dir <dir>] [--json]`
- **Examples:**
  ```bash
  nuvira lifecycle capability install --dir ./acme-method
  nuvira lifecycle capability approve --by dheeraj
  nuvira lifecycle capability enable
  nuvira lifecycle capability check --read . --write .nuvira/artifacts
  nuvira lifecycle capability run --command npm --arg test --timeout 900000
  nuvira lifecycle capability diff
  nuvira lifecycle capability rollback
  ```
- **Safety boundary:** none of these commands runs the capability. `check` and `run` are the gate;
  a call outside the declared permissions, an unapproved or disabled version, or an entrypoint that
  resolves outside the installed version is refused with the reason, not attempted. `uninstall`
  never touches the directory it was installed from.

## 15. Delivery Grid — plan, execute and verify a program

The Grid is the Stage 1 local delivery path. A **program** is a validated packet DAG; a **packet** is
one bounded unit of work with declared output paths and acceptance criteria. The broker owns leases,
fencing and packet state, a worker produces a patch, an independent reviewer decides, and the merge
coordinator integrates only an approved patch. These commands expose that authority without giving a
worker a merge right.

### 15.1 Propose and optionally install a program

- **Objective:** Ask a model to propose a packet DAG for a goal, validate it with the same rules the
  broker uses, and write the spec. `--install` is a separate explicit action. `--test-command` records
  the program's cross-packet integration suite in the plan; `--contract` names the contract clause it
  enforces.
- **Command:** `nuvira grid plan <goal> [--base <sha>] [--program <id>] [--name <name>] [--repo <repo>] [--budget <usd>] [--mode <latency|cost>] [--max-packets <n>] [--provider <id>] [--model <name>] [--out <path>] [--test-command <cmd>] [--contract <name>] [--install] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid plan "ship a versioned notes API with tests" --base HEAD
  nuvira grid plan "ship a versioned notes API with tests" --base HEAD --program notes-v1 --install
  nuvira grid plan "ship a versioned notes API with tests" --base HEAD \
    --test-command "npm run test:integration" --contract notes.contract --install
  nuvira grid plan "ship a versioned notes API with tests" --base HEAD --out plan.json --json
  ```
- **Safety boundary:** the model proposes; it cannot set the program id, repo or budget, and every
  packet base is pinned to `--base`. Cycles, unordered path conflicts, unsafe paths, empty plans and
  over-cap plans are refused, not repaired. An integration contract with no command, or a contract
  name without `--test-command`, is refused before the plan is written.

### 15.2 Execute an installed program locally

- **Objective:** Claim, execute, independently review and merge dependency-ready packets in order,
  using disposable worktrees. The checked-out repository is never written; the result is a new
  `grid/<program>-<stamp>` branch. When the program records an integration suite, that command is used
  after every merge; a differing `--test-command` is refused rather than silently replacing the
  recorded evidence.
- **Command:** `nuvira grid run <programId> [--root <path>] [--repo <path>] [--test-command <cmd>] [--fast-test-command <cmd>] [--enforce-governance] [--protected-branch] [--critical-approval <path>] [--provider <id>] [--model <name>] [--reviewer-provider <id>] [--reviewer-model <name>] [--max-packets <n>] [--keep-worktrees] [--json]`
- **Examples:**
  ```bash
  nuvira grid run notes-v1 --repo . --test-command "npm test --silent"
  nuvira grid run notes-v1 --enforce-governance \
    --fast-test-command "npm test --silent -- src/notes" \
    --critical-approval ./critical-approval.json
  nuvira grid run notes-v1 --provider ollama --model qwen3-coder \
    --reviewer-provider ollama --reviewer-model qwen3-coder --json
  nuvira grid run notes-v1 --max-packets 4 --keep-worktrees
  ```
- **Safety boundary:** `--keep-worktrees` leaves the disposable checkouts for inspection; without it
  they are removed. The branch remains. The command exits `1` unless the loop reaches `complete`, so
  a blocked review or merge cannot look like success. Each packet is merged before the next is
  claimed; workers cannot review or merge their own artifact. A failed integration suite blocks the
  merge, rolls the scratch worktree back and names the program's contract clause. When
  `--enforce-governance` is on, a fast patch also requires the accepted capability to have an
  observed `enforce`/`autonomous` autonomy-ledger record; a missing or self-declared record is refused
  as `fast-lane-trust-required`, not merged.

### 15.3 Build and verify evidence

- **Objective:** Snapshot the whole program in one transaction and verify the bundle independently of
  the dashboard or a live broker. `--require-complete` is the release gate. `--replay` additionally
  re-derives packet, review and merge verdicts from the event chain; a resealed bundle whose records
  no longer match the chain fails the command. `--sign-key` writes an Ed25519 attestation, and
  `--anchors` verifies it against public keys supplied out of band. Without anchors a signature is
  reported as `integrity-only`, never as valid authorship. When the program records an integration
  suite, a merged packet whose merge record has no passing suite check fails verification.
- **Command:** `nuvira grid bundle <programId> [--root <path>] [--out <path>] [--json] [--sign-key <path>] [--key-id <id>] [--signer <name>]` ·
  `nuvira grid verify <bundle> [--require-complete] [--json] [--replay] [--anchors <path>] [--require-signature]`
- **Examples:**
  ```bash
  nuvira grid bundle notes-v1
  nuvira grid verify .nuvira/grid/evidence/notes-v1.json --require-complete
  nuvira grid verify .nuvira/grid/evidence/notes-v1.json --require-complete --replay
  nuvira grid bundle notes-v1 --sign-key release-key.pem --signer release-bot
  nuvira grid verify .nuvira/grid/evidence/notes-v1.json --anchors release-anchors.json --require-signature
  nuvira grid bundle notes-v1 --out /tmp/notes-evidence.json --json
  # generatedAt is the program's last recorded activity, so repeated builds of unchanged
  # records keep the same digest; it is not wall-clock time.
  ```

### 15.4 Check edit ownership

- **Objective:** Ask whether a lease may edit its declared paths right now. A lapsed lease, stale
  fencing, missing path lock or conflicting holder is refused with the reason.
- **Command:** `nuvira grid guard --lease <leaseId> --fencing <n> --control-epoch <n> [--root <path>] [--json]`
- **Example:**
  ```bash
  nuvira grid guard --lease <leaseId> --fencing 2 --control-epoch 0 --json
  ```

### 15.5 Materialize the observation stream

- **Objective:** Write or check the append-only, one-record-per-packet observation stream. `--final`
  backfills accepted-unmerged and merge-failed packets; `size: null` means the producer supplied no
  metrics, not that the change was zero bytes.
- **Command:** `nuvira grid observe <programId> [--stream <path>] [--final] [--check] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid observe notes-v1
  nuvira grid observe notes-v1 --final --check
  ```

### 15.6 Record a scoped waiver

- **Objective:** Record a named, expiring exception for one exact review finding. A waiver is not a
  settings toggle and the merge coordinator does not read it.
- **Command:** `nuvira grid waive <programId> --review <reviewId> --finding <text> --by <name> --reason <text> --expires <iso> [--policy <path>] [--root <path>] [--json]`
- **Example:**
  ```bash
  nuvira grid waive notes-v1 --review <reviewId> --finding "missing changelog" \
    --by ada --reason "release note lands separately" --expires 2026-12-01T00:00:00Z \
    --policy .nuvira/grid/waiver-keys.json
  ```
- **Safety boundary:** the signature covers the packet's risk class, so an
  approval made for a low-risk packet cannot be replayed for a high-risk one.
  `--policy` is a JSON key registry (`{"keys":[{"publicKey":"…",
  "riskClasses":["low"],"approvedBy":"ada"}]}`); when it is supplied, an
  unregistered key, a key cleared for another class, or an expired key is
  refused. A program that already records a policy-cleared waiver refuses a new
  waiver unless the registry is supplied again.

### 15.7 Attribute and reconcile cost

- **Objective:** Record one attempt/provider/model cost row, compare a program's rows with a closed
  provider invoice within 5%, show the ledger and reconciliation history, or inspect every governance
  cost component with `grid cost components`. Planner, worker, reviewer and coordinator rows share the
  same ledger, keyed by component and call id; the coordinator is deterministic and its free `$0` row
  records no provider model call, not compute cost. Only `provider-reported` and `invoice-allocated`
  dollars count as evidence; an estimate is displayed separately and never makes a reconciliation pass.
- **Command:** `nuvira grid cost record --attempt <attemptId> --provider <id> --model <name> --usd <n> --source <source> [--input-tokens <n>] [--output-tokens <n>] [--at <iso>] [--root <path>] [--json]` ·
  `nuvira grid cost reconcile <programId> --provider <id> --invoice-usd <n> --since <iso> --until <iso> [--note <text>] [--root <path>] [--json]` ·
  `nuvira grid cost show <programId> [--root <path>] [--json]` ·
  `nuvira grid cost components <programId> [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid cost record --attempt <attemptId> --provider openai --model gpt-4.1 \
    --usd 1.24 --source provider-reported
  nuvira grid cost reconcile notes-v1 --provider openai --invoice-usd 1.29 \
    --since 2026-11-01T00:00:00Z --until 2026-12-01T00:00:00Z
  nuvira grid cost show notes-v1 --json
  nuvira grid cost components notes-v1
  ```
- **Budget and deadline gates:** when the program has a positive budget,
  `grid claim` refuses with `budget-exhausted` once provider-reported or
  invoice-allocated rows reach it. A past `deadline` refuses with
  `deadline-exceeded`, a packet whose own `budget.maxUsd` is spent refuses with
  `packet-budget-exhausted`, and `budget.maxWallClockMin` caps the lease TTL even
  when `expectedMinutes` is longer. `budget: 0` / `maxUsd: 0` mean uncapped, and
  estimates are displayed but never block a claim. `grid cost show` prints
  recorded spend, remaining budget and utilisation. The gates are at claim time
  because refusing to record an incurred cost would hide spend, not prevent it.

### 15.8 Read projections and plan retention

- **Objective:** Derive read-only views from the sealed observation stream, attach lifecycle receipts
  to the D5 debugger workbench through the control service, or plan retention tiers, without creating
  a second history or moving a byte. Each projection names every source digest and can be written as
  a content-addressed manifest.
- **Command:** `nuvira grid failures <programId> [--write <path>] [--root <path>] [--json]` ·
  `nuvira grid graph <programId> [--write <path>] [--root <path>] [--json]` ·
  `nuvira grid hypotheses <programId> [--checks <dir>] [--write <path>] [--root <path>] [--json]` ·
  `nuvira grid debugger <programId> [--lifecycle <graphId>] [--packet <packetId>] [--root <path>] [--json]` ·
  `nuvira grid retention <programId> [--now <iso>] [--hold <packetId...>] [--grant-corpus <packetId...>] [--deletion-authority <name>] [--write-manifest] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid failures notes-v1 --json
  nuvira grid graph notes-v1 --write .nuvira/grid/graph.json
  nuvira grid hypotheses notes-v1 --checks .nuvira/grid/checks --json
  nuvira grid debugger notes-v1 --lifecycle <graphId>
  nuvira grid retention notes-v1 --hold pkt-3 --deletion-authority ada --json
  ```
- **D5 lifecycle receipts:** `grid debugger` builds `d5.debugger-workbench`, then attaches receipts
  from `inspectLifecycleRun` for each explicit `--lifecycle <graphId>`: status, ordered events,
  retry/skip/refusal/waiver summary, gates, evidence, cost and replay. The D5 projection and its
  digest are untouched, and the investigation has its own digest. An observation names no lifecycle
  run, so nothing is guessed; an unknown or unsafe id is reported and exits 1. The record says
  `archival-investigation-only`: no gate, claim, retry or merge reads it.
- **Safety boundary:** D1–D3 are projections, not stores: a tampered observation is refused rather
  than repaired. A D3 brief stays `verified: false` until a failing check has a readable log;
  integration checks come from the merge record, while `--checks` supplies bundles for checks run
  outside the merge step. `grid retention` never deletes, moves or compacts: `--deletion-authority`
  is a requirement recorded in the plan, not a command to delete, and an open hold blocks a move.

### 15.9 Read lane economics

- **Objective:** Report `GB6` lane evidence from an installed program: packets, attempts, reviews,
  merges, recorded and estimated USD, and recorded merge-check wall-clock, grouped by the actual-diff
  lane. The report adds per-lane sample counts and deterministic 95% bootstrap intervals for recorded
  cost and measured test time; intervals are withheld below 20 samples and labelled
  `insufficient-sample`. It pairs fast and governed packets that carry the same explicit `taskId` and
  reports fast-minus-governed cost and test deltas. The id is validated at install, persisted in
  `grid_packets` (schema v15), and never inferred from `packet.id`; a missing id reduces the pair count. Missing cost is `NOT RECORDED`, never `$0`; escaped defects are `NOT
  RECORDED` until they are linked to a later lane record. This is a measurement surface, not a claim
  that a lane is cheaper, and it is not the frozen `GB6` task-set result.
- **Command:** `nuvira grid economics <programId> [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid economics notes-v1
  nuvira grid economics notes-v1 --json
  # comparison is `insufficient-sample` until both fast and governed have 20 paired taskIds
  ```

### 15.10 Freeze and gate the GB6 lane corpus

- **Objective:** Prevent a lane-economics conclusion from being derived from a workload that changed
  between runs. Freeze each task's id, objective, starting fixture and executable acceptance command
  before executing any lane, verify the manifest digest, then gate a default-lane review on exact `direct`/`fast`/`governed` coverage and a quality
  outcome for every task and lane. A missing quality outcome blocks; missing escaped-defect records
  are reported as `NOT RECORDED`, never as zero. The gate is evidence for a later human routing
  decision; it does not change a default lane or make an efficiency claim.
- **Command:** `nuvira grid benchmark freeze <input> --out <suite>` ·
  `nuvira grid benchmark verify <suite> [--json]` ·
  `nuvira grid benchmark plan <suite> --tier <20|50|100> [--out <plan>] [--json]` ·
  `nuvira grid benchmark run <suite> --campaign <id> --tier <20|50|100> --out <results> [--lanes <list>] [--tasks <list>] [--provider <id>] [--model <id>] [--reviewer-provider <id>] [--reviewer-model <id>] [--root <path>] [--escaped-defect-detector] [--json]` ·
  `nuvira grid benchmark report <results> --suite <suite> [--root <path>] [--escaped-defects <path>] [--require-proof] [--json]` ·
  `nuvira grid benchmark gate [programId] --suite <suite> [--campaign <results>] [--quality <file>] [--escaped-defects <file>] [--escaped-defect-detector] [--pricing <path>] [--root <path>] [--json]` ·
  `nuvira grid benchmark export <results> --suite <suite> --out <dir> [--pricing <path>] [--sign-key <path>] [--key-id <id>] [--signer <name>] [--json]` ·
  `nuvira grid benchmark verify-bundle <dir> [--anchors <path>] [--require-signature] [--json]`
- **Examples:**
  ```bash
  # tasks.json: {"id":"gb6-v1","tasks":[{"id":"task-1","objective":"..."}]}
  nuvira grid benchmark freeze tasks.json --out gb6-v1.suite.json
  nuvira grid benchmark verify gb6-v1.suite.json
  nuvira grid benchmark plan gb6-v1.suite.json --tier 20 --out gb6-v1.plan.json
  nuvira grid benchmark run gb6-v1.suite.json --campaign gb6-v1 --tier 20 \
    --provider deepseek --model deepseek-flash \
    --reviewer-provider deepseek --reviewer-model deepseek-flash \
    --out gb6-v1.results.json
  # quality.json: [{"taskId":"task-1","lane":"fast","outcome":"passed"}]
  # Gate the whole campaign: every cell program named by the results file is read.
  nuvira grid benchmark gate --campaign gb6-v1.results.json --suite gb6-v1.suite.json
  # Or inspect one cell's evidence on its own.
  nuvira grid benchmark gate notes-v1 --suite gb6-v1.suite.json --quality quality.json
  nuvira grid benchmark report gb6-v1.results.json --suite gb6-v1.suite.json --require-proof
  # Portable evidence: copy the broker that paid for the cells and seal a manifest.
  nuvira grid benchmark export gb6-v1.results.json --suite gb6-v1.suite.json \
    --out evidence/gb6-v1 --sign-key evidence-key.pem --signer gb6-export
  # Verify on a fresh clone: file hashes, manifest digest, signature, then every cell.
  nuvira grid benchmark verify-bundle evidence/gb6-v1 --anchors anchors.json --require-signature
  ```
  `--escaped-defect-detector` records the full frozen acceptance check that runs after a cell's
  merge as the escaped-defect observation: a fast cell that passed its targeted gate and then failed
  that later check counts as one escaped defect, and the results file names the detector in
  `provenance.escapedDefects`. Without the flag the field stays `null` and the report and gate say
  `NO DETECTOR`, never zero.
  `benchmark run` prices measured tokens with `--pricing` (default
  `benchmarks/gb6/pricing-manifest.json`): a provider that states `usage.cost` is recorded as stated,
  otherwise `tokens × frozen rate` is recorded as a `rate-card` row, and the manifest digest is written
  to `provenance.pricing`. A cell with no rate for its provider/model fails with a message naming the
  gap — never `$0` — and a rate card whose digest no longer matches its contents is refused, so rates
  cannot be edited after a run used them.
  `benchmark run` prints the campaign `broker` root and records it in the results file; pass that
  value to `report --root`, not the git repository, so every cell is re-read from the ledger.
  `--escaped-defects` supplies a later-lane record (`[{taskId, lane, count}]`); a cell it does not
  name stays `NOT RECORDED` and blocks the efficiency claim, and the report states whether the
  counts came from the results file, the supplied record, or both.
  The gate exits 1 when `defaultLaneEligible` is false. It checks that the suite was frozen before the
  program was created, that the digest still matches, that every task appears in all three lanes, and
  that quality covers every `lane:taskId` pair. Use `--escaped-defects escaped.json` when a later
  D1/D2 record exists; otherwise the output says `NO DETECTOR` (nothing watched) or `NOT RECORDED`
  after `--escaped-defect-detector` declares a detector that simply has no rows.

  `--campaign <results>` gates the campaign, not one program: the runner installs one program per
  lane×task cell, so a single-program gate sees one cell of the matrix and reports the other 59 as
  missing. In campaign mode the command opens `results.brokerRoot`, merges every cell program into
  one economics report, and adds `campaign-cell-missing`, `campaign-cell-failed` and
  `campaign-program-unreadable` to the blocking reasons. The `<programId>` form remains for
  inspecting one cell.

  `plan` chooses the exact task × lane matrix before any run. `report` scores a runner-produced results
  file; it exits 1 when cells or quality outcomes are missing, and `--require-proof` also fails unless
  the paired fast-minus-governed cost interval excludes no-effect at equal-or-better measured quality.
  `--require-proof` requires `--root`: every cell is re-checked against the installed program, the
  frozen task id, the merge record and the `grid_costs` rows, so a hand-written results file cannot
  support the claim. A 20/50/100 tier is an exact frozen corpus size; it is never a slice selected
  after seeing results.
  The result file uses `{kind:"nuvira.grid.benchmark-campaign-results",version:3,suiteId,suiteDigest,tier,completedAt,brokerRoot,provenance:{runner:{id,version},repo:{commit},suiteSha256,models:{planner,worker,reviewer},startedAt},runs:[{taskId,lane,programId,qualityCommand,costSource:"ledger",quality,claimedSuccess,falsePass,escapedDefects,recordedUsd,testWallClockMs,cycleTimeMs,reviewLatencyMs,attempts}],failures:[{taskId,lane,message}]}`.
  A cell that fails before producing a run is recorded in `failures` and the campaign continues, so
  one failed cell cannot discard the cells that already ran. The file is still written; the command
  exits 1 because an incomplete matrix cannot support a claim.
  `qualityCommand` must equal the frozen acceptance command and `costSource` must be `ledger`;
  results without provenance are refused rather than scored.

### 15.11 Preview the governance lane

- **Objective:** Ask the deterministic router which lane a proposed change would take — `direct`,
  `fast`, `governed` or `critical` — and why, without creating a packet or changing routing. The
  declared risk is advisory: protected paths, data class, operation, diff size, test changes and an
  interface break are re-read, and unknown input routes to `critical`. This is a dry run; the default
  path remains `governed`.
- **Command:** `nuvira grid route <path...> [--risk <low|medium|high|critical>] [--classification <public|internal|confidential|restricted>] [--operation <write|delete|rename|permission|dependency>] [--test-change <none|added|modified|deleted|skipped|weakened>] [--interface <none|compatible|breaking>] [--trust <observe|suggest|shadow|enforce|autonomous>] [--trust-basis <observed|self-declared>] [--capability <id>] [--diff-lines <n>] [--files <n>] [--binary-files <n>] [--json]`
- **Examples:**
  ```bash
  nuvira grid route README.md docs/design.md
  nuvira grid route src/auth/session.ts --risk low --interface compatible
  nuvira grid route src/notes.ts --diff-lines 40 --test-change added
  nuvira grid route src/notes.ts --trust enforce --trust-basis observed --capability lifecycle.run
  nuvira grid route src/auth/session.ts --json
  ```
- **Safety boundary:** `--trust-basis observed` requires `--capability <id>` and reads the autonomy
  ledger; an unknown capability is refused, and a revoked one resolves to `observe`, so it cannot
  select `fast`. Trust never lowers change risk: an `autonomous` producer editing an auth path is
  still `critical`. A protected rule file is itself classified `critical`. No packet is created and
  no merge authority changes.

### 15.12 Enroll and run a Grid node

- **Objective:** Turn a machine into a Grid worker. A Prime gateway (`serve`) issues short-lived
  enrollment tokens; a node signs its descriptor with a local key and enrolls (`register`), reports
  liveness (`heartbeat`), claims and runs packets (`work`), records an independent review
  (`review`), merges reviewed packets (`deliver`), and can be taken out of service (`retire`) or
  refused outright (`revoke`). `list` sweeps lapsed heartbeats before printing the registry, so a
  node that stopped reporting never reads as healthy.
- **Command:** `nuvira grid node <token|serve|register|heartbeat|work|review|deliver|retire|list|revoke|service>`
  - `nuvira grid node token` — mint a short-lived enrollment token for one organization (`--ttl-minutes`, default 15). `--uses <n>` lets one token enroll a batch of distinct nodes (max 500); the default stays single-use.
  - `nuvira grid node serve` — run the Prime gateway (federation secret, worker gateway, optional auto-delivery). `--tls-cert`/`--tls-key` serve BOTH listeners over TLS, and `--tls-ca` with `--tls-require-client-cert` add mutual TLS; node identity stays the Ed25519 request signature either way. `--policy-version <v>` with `--accept-policy-versions <list>` opens an N-1 window so un-upgraded nodes keep claiming during a rollout; anything outside the window is refused `node-policy-mismatch` at claim time.
  - `nuvira grid node register` — sign this node's descriptor and enroll it at a Prime gateway.
  - `nuvira grid node heartbeat` — send signed heartbeats once, or continuously with `--every <seconds>`.
  - `nuvira grid node work` — claim and run packets (`--executor command|model`, `--watch` to keep claiming).
  - `nuvira grid node review` — record an independent review verdict for a packet artifact from this node.
  - `nuvira grid node deliver` — merge accepted packets that an independent review already approved.
  - `nuvira grid node retire` — take a queued packet that can never run out of the claim queue.
  - `nuvira grid node list` — sweep lapsed heartbeats, then list registered nodes.
  - `nuvira grid node revoke` — revoke a node; later heartbeats from it are refused.
  - `nuvira grid node service` — the service family for a node loop:
    `nuvira grid node service install` installs it as a supervised unit,
    `nuvira grid node service status` prints attempt health,
    `nuvira grid node service restart` restarts it, and
    `nuvira grid node service uninstall` removes it.
- **Examples:**
  ```bash
  nuvira grid node token --organization acme --ttl-minutes 15
  nuvira grid node serve --port 8788 --deliver acme/program --deliver-repo ../acme-clean
  nuvira grid node register --prime http://127.0.0.1:8788 --token <token> --capabilities implementation,review
  nuvira grid node heartbeat --every 30
  nuvira grid node work --executor model --watch
  nuvira grid node review <packet-id> --artifact <hash> --verdict approve
  nuvira grid node deliver --program acme/program
  nuvira grid node list
  nuvira grid node revoke <node-id>
  nuvira grid node service install
  ```
- **Safety boundary:** Every node-to-Prime call is signed with the node's own key and the federation
  secret; a heartbeat from a revoked node is refused, and a token is bound to one organization and
  expires. `deliver` merges only packets that carry an INDEPENDENT review — a node cannot approve its
  own work into the program. `service` writes attempt health for `service status` and holds a lock
  file, so two loops never run against the same node state.

### 15.13 Sign a named critical approval

- **Objective:** A merge whose governance lane is `critical` needs a named human, not a lane setting.
  `approver init` generates a 0600 Ed25519 key and prints the approval-policy entry that trusts it for
  the risk classes it may sign; `approve` signs a statement bound to the program, packet, accepted
  artifact hash, base commit and an optional expiry. The broker re-derives that statement and refuses
  the merge without a valid signature from a key the policy trusts for `critical`.
- **Command:** `nuvira grid approver init --name <name> [--out <path>] [--risk-classes <list>] [--force] [--json]` ·
  `nuvira grid approve --program <id> --packet <id> --artifact <hash> --base <commit> --by <name> [--key <path>] [--expires <iso>] [--out <path>] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid approver init --name "Ada Lovelace" --out ~/.keys/approver.pem --json
  nuvira grid approve --program notes-v1 --packet pkt-auth-2 \
    --artifact 7cf3741c49b919134fd1617438d1e7f6400d18dcde5d02958fcf77296c137d46 \
    --base 6a73f4771667bc388351055b35170e85cf82542c \
    --by "Ada Lovelace" --expires 2026-12-02T00:00:00Z --out approval.json
  nuvira grid run notes-v1 --critical-approval approval.json
  ```
- **Safety boundary:** the key defaults to `~/.nuvira/approver.pem`, then `~/.keys/approver.pem`; a
  missing, unreadable or non-Ed25519 key is named before anything is signed. Trust is never implied —
  a key that is not in the approval policy is not enough to merge. Changing the artifact, the base
  commit, the program or the packet invalidates the signature, and an approval is not a waiver: it
  cannot clear a failed review or a failed integration suite.

### 15.14 De-escalate a lane with a signed decision

- **Objective:** Record a named, expiring, signed decision that lowers the router's lane for one
  program, one packet or one path glob — for example a governed docs change that is provably safe.
  The decision is evidence the router reads, not an environment switch, and it can be inspected and
  revoked without deleting history.
- **Command:** `nuvira grid deescalate grant <programId> --from <lane> --to <lane> --reason <text> --by <name> [--expires <iso>] [--key <path>] [--packet <id>] [--path-glob <glob>] [--evidence <text>] [--policy <path>] [--root <path>] [--json]` ·
  `nuvira grid deescalate list <programId> [--root <path>] [--json]` ·
  `nuvira grid deescalate inspect <programId> <deescalationId> [--root <path>]` ·
  `nuvira grid deescalate revoke <programId> <deescalationId> --by <name> --reason <text> [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid deescalate grant notes-v1 --from governed --to fast --path-glob "docs/**" \
    --by "Ada Lovelace" --reason "docs-only change, reviewed twice" --expires 2026-12-15T00:00:00Z
  nuvira grid deescalate list notes-v1
  nuvira grid deescalate revoke notes-v1 <deescalationId> --by "Ada Lovelace" --reason "scope widened"
  ```
- **Safety boundary:** a decision can only lower within the lanes it names, is bound to a named person
  and an expiry, and is refused when unsigned or unknown. `revoke` stops it applying immediately; the
  record is kept so the history still shows it existed.

### 15.15 Roll up fleet cost

- **Objective:** Sum every program in a broker root by department, provider, model, component, trust
  tier or capability, with `markdown` and `csv` output for a report. Only recorded rows count; a
  dimension with no metered row stays `unattributed` instead of being guessed onto a tier.
- **Command:** `nuvira grid cost fleet [--by <department|provider|model|component|trust-tier|capability>] [--since <iso>] [--until <iso>] [--pricing <path>] [--format <table|json|markdown|csv>] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid cost fleet
  nuvira grid cost fleet --by capability --format markdown
  nuvira grid cost fleet --by trust-tier --since 2026-11-01T00:00:00Z --until 2026-12-01T00:00:00Z --format csv
  ```
- **Safety boundary:** this is a read-only roll-up of the same ledger `cost show` reads, priced by the
  frozen rate card when a row carries measured tokens; it creates no cost row and reconciles nothing.

### 15.16 Inspect and rotate the capability keyset

- **Objective:** Operate the Ed25519 keyset that signs worker and review capability tokens without a
  model call. `list` and `inspect` load the keyset read-only (reporting on an empty root creates no
  keys); `rotate` keeps the previous key verifying for a grace window; `revoke-key` refuses a key's
  tokens immediately and `revoke-token` withdraws one credential without touching its key. `inspect`
  prints the verified scope — program, packet, worker, node, paths, classification, egress, budgets,
  policy epoch and jti — or the exact refusal code.
- **Command:** `nuvira grid capability list [--root <path>] [--json]` ·
  `nuvira grid capability rotate [--grace-hours <n>] [--root <path>] [--json]` ·
  `nuvira grid capability revoke-key <keyId> [--root <path>] [--json]` ·
  `nuvira grid capability revoke-token <jti> [--root <path>] [--json]` ·
  `nuvira grid capability inspect --token <token> [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid capability list
  nuvira grid capability rotate --grace-hours 24
  nuvira grid capability inspect --token <token> --json
  nuvira grid capability revoke-token <jti>
  nuvira grid capability revoke-key <keyId>
  ```
- **Safety boundary:** an active key cannot be revoked while it is the only one that can sign, so a
  rotation precedes a withdrawal. A revoked key verifies nothing and a revoked token is refused even
  though its key still works. Revocation is local to this root until a distribution path carries it.

### 15.17 Promote an enrolled node

- **Objective:** Change an enrolled node's trust grant — its trust tier, classification ceiling and
  allowed egress — without re-enrolling it. The operator and a reason are required, because a widened
  grant is an audited change rather than a default.
- **Command:** `nuvira grid node promote <id> --trust-tier <tier> [--max-classification <level>] [--egress <host,...>] --operator <name> --reason <text> [--dir <dir>] [--json]`
- **Examples:**
  ```bash
  nuvira grid node promote mac-prime --trust-tier review \
    --max-classification internal --egress api.github.com --operator dheeraj --reason "review lane"
  ```
- **Safety boundary:** a promotion can only widen a grant the registry accepts; an unknown node,
  tier or classification is refused rather than stored as text.

### 15.18 Read the governance policy

- **Objective:** Print the governance policy a run would be held to, with its digest, without
  changing anything — the same read-only view a reviewer can compare against a bundle.
- **Command:** `nuvira grid policy [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid policy
  nuvira grid policy --json
  ```
- **Safety boundary:** read-only. No policy file is created or migrated by reading it.

### 15.19 Run the GB1 and GB3 benchmark tiers

- **Objective:** Fix a frozen corpus before execution, run one arm over it and score the result.
  `gb1 plan` fixes the task list, `gb1 run` runs an arm and writes per-task results, and
  `gb1 report` scores them per task and per stratum, counting a missing task instead of dropping
  it. `gb3 suite` freezes the gauntlet's fixtures as a grid benchmark suite and `gb3 run` runs
  those frozen tasks through the governed Grid, each fixture judged by its reviews.
- **Command:** `nuvira grid gb1 plan --tier <tier> [--arm <arm>] [--out <path>] [--json]` ·
  `nuvira grid gb1 run --tasks <path> [--arm <arm>] [--provider <id>] [--model <name>] [--campaign <name>] [--out <path>] [--json]` ·
  `nuvira grid gb1 report --suite <path> [--provenance <path>] [--out <path>] [--json]` ·
  `nuvira grid gb3 suite [--fixtures <path>] [--spec <path>] [--out <path>] [--json]` ·
  `nuvira grid gb3 run --spec <path> [--arm <arm>] [--max-usd <usd>] [--out <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid gb1 plan --tier 20 --arm direct --out gb1-plan.json
  nuvira grid gb1 run --tasks gb1-plan.json --arm governed \
    --provider deepseek --model deepseek-flash --out results.json
  nuvira grid gb1 report --suite gb1-plan.json --provenance results.json --out report.json
  nuvira grid gb3 suite --spec gb3.json --out gb3-suite.json
  nuvira grid gb3 run --spec gb3-suite.json --arm governed --max-usd 2
  ```
- **Safety boundary:** planning and freezing run no model calls; a run does, and it charges the
  budget it is given. A task with no result is counted as missing, never as a pass.

### 15.20 Report the ledger schema

- **Objective:** Name the ledger's schema version and what an upgrade would do, and rehearse a
  migration on a **copy** without touching the original. A newer ledger than this build understands
  is refused by name rather than opened.
- **Command:** `nuvira grid schema [--from <version>] [--rehearse] [--root <path>] [--json]`
- **Examples:**
  ```bash
  nuvira grid schema
  nuvira grid schema --rehearse --from 27
  nuvira grid schema --json
  ```
- **Safety boundary:** a plain report is read-only; `--rehearse` works on copies and reports the
  original's checksum unchanged.

---

## 17. Wrap an external agent — Claude Code, or a command of your own

- **Objective:** Drive an EXTERNAL coding agent under Nuvira's record. Nuvira starts it, bounds
  the wall clock (and the turn count where the agent supports it), redacts secrets before they
  enter **Nuvira's own transcript and evidence** (it does not intercept the agent's writes — see
  Safety boundary), and seals **one** digest-addressed evidence file that a reviewer can verify
  from the file alone. This is the mechanical form of the product thesis — Nuvira is the
  gate around whichever agent did the work; it is not a claim that Nuvira writes better code.
- **Command:** `nuvira wrap <agent> --task "<goal>" [--cwd <dir>] [--timeout <seconds>] [--max-turns <n>] [--model <model>] [--permission-mode <mode>] [--gate [--egress <hosts...>] [--allow-mcp <tools...>] [--allow-write <paths...>] [--policy <path>] [--gate-transport http|command] [--ignore-grants]] [--out <path>] [--sign-key <pem>] [--signer <name>] [--dry-run] [--quiet]` ·
  `nuvira wrap grant <scope> [--ttl <minutes>] [--json]` · `nuvira wrap grants [--json]` ·
  `nuvira wrap revoke-grant <scope>` ·
  `nuvira wrap verify <file> [--anchors <path>] [--require-signature] [--json]`
- **Agents:** `claude` (Claude Code's headless `-p --output-format stream-json` mode) and
  `custom` (any other CLI, via `--cmd "<command with {task}>"`).
- **Examples:**
  ```bash
  # See the exact command first — nothing is spawned and nothing is spent.
  nuvira wrap claude --task "write a PR summary and evidence bundle" --dry-run

  # Run it, bounded to 10 minutes and 12 turns, and seal the evidence.
  nuvira wrap claude --task "write a PR summary" --timeout 600 --max-turns 12

  # Attest the evidence with an Ed25519 key, then verify against an out-of-band anchor.
  nuvira wrap claude --task "fix the failing test" --sign-key ~/.nuvira/wrap.pem --signer "Dheeraj"
  nuvira wrap verify .nuvira/wrap/wrap-<id>.json --anchors wrap-anchors.json --require-signature

  # Any other agent: the template names where the task goes.
  nuvira wrap custom --task "summarise CHANGELOG.md" \
    --cmd 'codex exec {task}'

  # Veto seam (Claude Code only): deny the call BEFORE it runs.
  nuvira wrap claude --task "write the page" --gate \
    --egress api.github.com --allow-mcp 'mcp__github__*'

  # Keep the allowlists in the repo; flags are merged in, never overridden.
  nuvira wrap claude --task "write the page" --gate --policy .nuvira/gate-policy.json

  # Extra scratch root for generated fixtures (the OS temp dir is already allowed).
  nuvira wrap claude --task "run the bench" --gate --allow-write ./bench-artifacts

  # Or grant that scope for 2 hours instead of repeating the flag every run.
  nuvira wrap grant ~/Desktop/reports --ttl 120
  nuvira wrap grants
  ```
- **What the evidence records:** the agent and its reported version/model, the redacted task, the
  exit code, turns, tool calls, tokens and the agent's own reported cost, a transcript hash, and
  the amount of redaction applied. `wrap verify` re-checks the body digest, the transcript hash
  when it sits beside the file, and the attestation against `--anchors`.
- **The veto seam — `--gate` (Claude Code only):** Nuvira writes an ephemeral settings file that
  registers a `PreToolUse` hook, passes it with `--settings`, and asks for
  `--include-hook-events`. By default the hook is an **HTTP hook to a loopback gate server**
  started for the run (bearer token, `127.0.0.1`, closed afterwards), so a tool call costs one
  local request instead of a ~57 ms Node process spawn (`--gate-transport command` keeps the
  process hook for debugging or constrained environments). Either transport blocks with
  `permissionDecision: "deny"`; both set `onFailure: "block"`, so a hook that crashes, times out
  or cannot connect blocks rather than fails open. Defaults are read-and-in-repo-edit
    allowed, and these denied: destructive shell (`rm -rf /`, force-push, `curl | sh`, …), writes
  whose resolved realpath escapes `--cwd`, the OS temp dir and any `--allow-write` root
  (symlinks included), secret-shaped content (AWS/GitHub/JWT/private-key/…), and **all**
  `WebFetch`/`WebSearch`/`mcp__*` egress until the operator names hosts with `--egress` or tools
  with `--allow-mcp`. The OS temp dir is allowed by default on purpose: scratch work (bench
  output, generated fixtures) must not have to be written into the repo to satisfy the boundary —
  a gate that forbids `/tmp` pushes junk into the workspace. Every write target is also classified
  into a closed set of zones — `declared`, `temp`, `system`, `home-sensitive`, `sibling-repo`,
  `home-other`. `system` (`/etc`, `/usr`, …) and `home-sensitive` (`~/.ssh`, `~/.aws`, `.env*`, …)
  are **hard rule denials** with no hint. `sibling-repo` and `home-other` still fail closed, but the
  receipt records a `grantRequests[]` entry naming the **minimum** scope that would unblock it, and
  the console prints the exact `--allow-write <suggestedScope>` — a scope question is answered with
  a scope, not a permanent widening. `nuvira wrap grant <scope> --ttl <minutes>` records that scope
  in the gitignored `.nuvira/grants.json` so the next runs consume it without a flag; grants are
  always expiring (default 60 min, max 24 h), system and credential paths are refused outright, and
  the receipt lists the grants it consumed. Every denial carries `source: "rule" | "adjudicated"`,
  so a future session/interactive grant can never read like a deterministic rule. `--policy <file>` reads a reusable
  `{"allowEgress": [...], "allowMcp": [...], "allowWrite": [...]}` file and **merges** it with
  the flags; it can add roots but cannot remove `cwd` or the temp dir, and cannot move the audit
  log. Every decision is appended to
  an audit file outside the workspace, and the sealed receipt carries
  `governance: { allowedCount, deniedCount, denials }` — the denials are inside the digest, so
  editing one breaks verification. `wrap verify` re-checks the counts against the listed denials
  and prints the gate line. **Until a run with a logged-in `claude` exercises `--gate`, treat the
  live integration as unverified; the hook contract itself is unit- and mock-tested.**
- **Safety boundary:** without `--gate` this is an **audit** seam: Nuvira does not proxy the
  agent's file edits or shell calls, so a secret the agent already wrote is already on disk —
  redaction keeps it out of the record, not out of the workspace. `--gate` is a real veto for the
  tools Claude Code routes through `PreToolUse`, but it is a **pattern-based policy, not a
  sandbox**: `/tmp` is writable by design, a shell command the patterns do not recognise can still
  write elsewhere, an unrecognised path is classified by prefix rather than inspected, and
  the hook does not mediate the agent's model calls. Claude's own model traffic still goes to
  Anthropic — wrapping it does not make the code local, and Nuvira claims only that secrets stay
  out of its record. It also does not cap spend — `--timeout` and `--max-turns` are the bounds it
  can actually enforce, and the reported cost is recorded, never presented as a ceiling. A run
  that never reached a model (not logged in, missing binary) is sealed as `blocked` and exits
  non-zero; it is never recorded as a delivery. Without `--sign-key` the file is digest-sealed
  only, and `wrap verify` says `integrity-only` rather than implying an authorship proof.
- **Recording scripts:** `DEMO_RUNBOOK.md` has three copy-pasteable demos
  (offline tamper proof, honest auth block, live gate) with their real expected output, plus the
  expiring-grant flow. The
  dashboard **Evidence Ledger** reads `.nuvira/wrap/*.json` through the same verifier and shows
  each receipt's digest, signature status and gate summary — including the denials.

---

*Document generated from the live CLI surface (`nuvira` v3.7.x). When in doubt,
`nuvira <command> --help` shows the authoritative signature for your installed version.*
