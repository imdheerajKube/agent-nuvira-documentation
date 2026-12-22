<!-- GENERATED FILE — do not edit by hand. -->
<!-- Regenerate: node scripts/generate-commands-surface.mjs -->
<!-- Drift guard: node scripts/generate-commands-surface.mjs --check -->
<!-- Source of truth: src/cli/cli-program.ts (createCLI) — generated from the live commander tree. -->

# CLI Command Surface

Every command, subcommand, alias, and flag the CLI exposes, derived from the
live command tree (not maintained by hand). For task-oriented, copy-pasteable
usage see the curated COMMANDS.md.


### `nuvira`

Nuvira — multi-agent AI coding CLI (local models & cloud APIs)

   - flags: `--debug, --task <task>, --version`
### `nuvira admin`

Admin governance policy for Auto routing (P6 M6.5) — allow/deny providers & models, hard cost cap, PII privacy, unblock control

### `nuvira admin policy`

Show the current governance policy + enforcement status

   - flags: `--json`
### `nuvira admin allow`

Add providers to the allow-list (empty = all providers allowed)

### `nuvira admin deny`

Add providers to the deny-list (wins over the allow-list)

### `nuvira admin allow-model`

Add models to the allow-list — a provider survives only if one of its candidate models is listed

### `nuvira admin deny-model`

Add models to the deny-list (wins over the allow-list)

### `nuvira admin max-cost`

Set the admin hard max cost per call (USD); joins routing.maxCostUsd (stricter wins)

### `nuvira admin pii-min`

Set the minimum privacy score (0-1) required when a task matches a PII pattern (default 1.0 = local-only)

### `nuvira admin unblock`

Control whether `nuvira models unblock` may override REGISTRY-learned blocks (false = admin-hard)

### `nuvira admin clear`

Remove one governance rule (the policy becomes permissive on that field)

### `nuvira admin role`

Manage RBAC roles over the admin surface (P6 M6.1 — requires admin role)

### `nuvira admin role add`

Assign a role to a user (first assignment exits legacy single-user mode)

### `nuvira admin role remove`

Remove a user's role assignment (if none remain, legacy permissive mode resumes)

### `nuvira admin role list`

List all role assignments

### `nuvira admin whoami`

Show the current identity and its effective RBAC permissions

### `nuvira admin cron`

Scheduled tool invocations (J2 — cron/jobs.py)

### `nuvira admin cron add`

Add a cron job: nuvira admin cron add nightly-build "0 3 * * *" build

   - flags: `--args <args>, --channel <channel>, --dry-run`
### `nuvira admin cron list`

List cron jobs with schedule + next run

### `nuvira admin cron remove`

Remove a cron job

### `nuvira admin cron run`

Run a cron job NOW (invoke its tool immediately)

### `nuvira chat`

Start an interactive chat session with AI

   - flags: `--approval-channel, --dev, --file <file>, --history <history>, --json-events, --keep-worktree, --model <model>, --no-cache, --provider <provider>, --resume [resume], --skill <skill>, --worktree`
### `nuvira edit`

Edit a file using AI assistance

   - flags: `--auto-route, --dry-run, --instruction <instruction>, --model <model>, --provider <provider>, --review`
### `nuvira plan`

Generate an implementation plan for a codebase task

   - flags: `--model <model>, --provider <provider>, --task <task>, --verbose`
### `nuvira config`

Manage Nuvira configuration

### `nuvira config set`

Set a configuration value

### `nuvira config get`

Get a configuration value

### `nuvira config list`

List all providers and their status

### `nuvira config init`

Initialize configuration interactively

### `nuvira config vault`

Secret vault management (Phase A1)

### `nuvira config vault status`

Show the active vault tier and migration state

### `nuvira config vault log`

Show recent vault access-log entries (K3 tamper-evident audit)

   - flags: `--limit <limit>`
### `nuvira config vault migrate-keys`

Move plaintext provider API keys from buffconfig.json into the vault

### `nuvira config gateway`

Manage gateway platform transports (tokens written to ~/.nuvira/.env)

### `nuvira config gateway list`

Show every platform transport and its env-var status

### `nuvira config gateway set`

Configure a platform transport (interactive wizard, or --set VAR=value)

   - flags: `--set <set>`
### `nuvira config gateway remove`

Remove a platform transport from the env file

   - flags: `--yes`
### `nuvira config gateway allow`

Allow a user/group to trigger the agent on a platform (written to gateway.policies in config)

### `nuvira config gateway disallow`

Remove a user/group from the allowed list of a platform

### `nuvira config gateway reply`

Set how unapproved senders are handled on a platform: polite (⛔ message) or silent (no reply)

### `nuvira config gateway send-authority`

Manage who may command the agent to send to OTHER people (gateway_send). Outbound-only gate — separate from `allow` (who may trigger).

### `nuvira config gateway notify`

Manage status recipients — contacts/groups that ALWAYS get pipeline completion summaries

### `nuvira config gateway ask-user-wait`

Ask-and-wait for clarifying questions on messaging channels: when a turn asks the sender a question, hold it for their reply instead of assuming option 1

### `nuvira config service`

Manage third-party service keys (image/video/search/vision/speech) in ~/.nuvira/.env

### `nuvira config service list`

Show every service backend and its env-var status

### `nuvira config service set`

Set a service key: config service set <serviceId> <ENV_VAR> <value> (or --set VAR=value)

   - flags: `--set <set>`
### `nuvira config service unset`

Remove a service key (all vars, or one with [varName]) from the env file

   - flags: `--yes`
### `nuvira config limit`

Show or change the size limits for document extraction and attachments

### `nuvira config limit list`

Show the effective extraction and attachment limits

### `nuvira config limit set`

Set a limit: config limit set <extract-max-chars|attachment-max-kb> <value>

### `nuvira config limit unset`

Restore a limit to its default

### `nuvira config capability`

Show or change the capability mode (balanced | max)

### `nuvira config capability show`

Show the effective capability mode

### `nuvira config capability set`

Set the capability mode: config capability set <balanced|max>

### `nuvira config capability unset`

Restore the default capability mode (balanced)

### `nuvira config catalog-feed`

Show or change the OpenRouter catalogue feed (cost/ecosystem priors only)

### `nuvira config catalog-feed show`

Show whether the catalogue feed is on, and how old its snapshot is

### `nuvira config catalog-feed set`

Enable or disable: config catalog-feed set <on|off>

### `nuvira config catalog-feed unset`

Remove the setting, restoring the default (off)

### `nuvira config catalog-feed refresh`

Fetch a fresh catalogue snapshot now (never runs during a turn)

### `nuvira config policy`

Show or change what the agent may run (allow / approve / deny)

### `nuvira config policy list`

Show the built-in floor and your overrides

   - flags: `--json`
### `nuvira config policy path`

Print the policy file path

### `nuvira config policy allow`

Run without asking (a built-in floor command still asks once)

### `nuvira config policy approve`

Ask once per session, then run (relaxes a built-in denial)

### `nuvira config policy deny`

Never run, whatever the request says

### `nuvira config policy remove`

Remove a prefix from every list

### `nuvira config policy clear`

Remove your overrides (all three lists, or one with --kind)

   - flags: `--kind <kind>, --yes`
### `nuvira cache`

Manage inference cache

### `nuvira cache stats`

Show cache statistics

### `nuvira cache clear`

Clear cached responses — all of them, or one workspace (project folder)

   - flags: `--unscoped`
### `nuvira checkpoint`

Snapshot a project’s files and roll a bad batch of edits back

   - flags: `--dir <dir>`
### `nuvira checkpoint create`

Snapshot the project’s files now (cheap; unchanged files are stored once)

   - flags: `--dir <dir>, --json, --max-file-bytes <max_file_bytes>`
### `nuvira checkpoint list`

List this project’s checkpoints, newest first

   - flags: `--all, --dir <dir>, --json, --limit <limit>`
### `nuvira checkpoint show`

Show one checkpoint: what it recorded, and what it skipped

   - flags: `--dir <dir>, --json`
### `nuvira checkpoint restore`

Put the files recorded by a checkpoint back

   - flags: `--clean, --dir <dir>, --dry-run, --force, --json, --yes`
### `nuvira checkpoint delete`

Delete one checkpoint (its files are not touched)

### `nuvira checkpoint prune`

Keep the newest N checkpoints and delete the rest

   - flags: `--keep <keep>`
### `nuvira models`

List available models from inference providers

   - flags: `--all, --json, --provider <provider>, --search <search>, --verify`
### `nuvira models refresh`

Probe providers and spot-check models, updating the Model Availability Registry

   - flags: `--json, --no-spot-check`
### `nuvira models status`

Show the Model Availability Registry (verified / unavailable / quota-parked models)

   - flags: `--json, --verbose`
### `nuvira models routable`

List provider/model pairs that are verified routable right now (JSON for IDE pickers)

   - flags: `--json`
### `nuvira models unblock`

Manually release a registry-blocked provider (escape hatch) and re-probe it against the live API

   - flags: `--json, --no-spot-check`
### `nuvira models warm`

Run one warmup cycle now: keep hot models warm, verify new ones, refresh the stale pool

   - flags: `--json`
### `nuvira models excluded`

Show which providers routing is currently skipping, and why (failure cooldowns, registry blocks, governance policy)

   - flags: `--json`
### `nuvira models staleness`

Show model staleness: last probe time, days since verification, and removal risk

   - flags: `--json`
### `nuvira models watch`

Run the model-registry maintenance daemon: probe + spot-check on a schedule

   - flags: `--interval <interval>, --no-spot-check`
### `nuvira execute`

Run a multi-agent pipeline to accomplish a goal

   - flags: `--auto-branch, --auto-route, --checkpoint, --checkpoint-list, --context-limit <context_limit>, --context-prune <context_prune>, --dry-run, --engine <engine>, --gatherer-model <gatherer_model>, --json-events, --keep-worktree, --max-repairs <max_repairs>, --memory, --memory-clear, --memory-stats, --model <model>, --no-session-recall, --no-session-store, --no-tool-calling, --plan-mode <plan_mode>, --planner-model <planner_model>, --provider <provider>, --repair-fallback-models <repair_fallback_models>, --repair-mode <repair_mode>, --resume [resume], --review, --reviewer-model <reviewer_model>, --sandbox, --seam, --session-recall, --session-store, --skill <skill>, --skip-tests, --tool-calling, --verbose, --worktree, --writer-model <writer_model>`
### `nuvira lifecycle`

Compile a lifecycle definition to a deterministic graph and verify its lockfile — no execution, no model call

### `nuvira lifecycle compile`

Compile a lifecycle definition (JSON) to its IR and optionally write the lockfile

   - flags: `--json, --lock <lock>`
### `nuvira lifecycle verify`

Recompile a definition and refuse a lockfile that no longer matches it

   - flags: `--lock <lock>`
### `nuvira lifecycle run`

Run a compiled lifecycle with stage bindings; an unbound stage fails the run, an advisory gate warns, a required gate blocks

   - flags: `--adapter-registry <adapter_registry>, --bind <bind>, --capability <capability>, --dir <dir>, --goal <goal>, --json, --keep-worktree, --no-isolate, --pack <pack>, --requested <requested>, --resume, --shadow, --signing-key <signing_key>`
### `nuvira lifecycle recover`

Inspect durable run state and resume from its checkpoint; refuses when nothing is recoverable

   - flags: `--bind <bind>, --capability <capability>, --dir <dir>, --dry-run, --goal <goal>, --json, --keep-worktree, --no-isolate, --requested <requested>, --signing-key <signing_key>`
### `nuvira lifecycle evidence`

Build an evidence manifest from a run, or verify one against the lock, checkpoint, events and signed artifacts

   - flags: `--dir <dir>, --json, --out <out>, --signing-key <signing_key>, --trusted-key <trusted_key>, --verify <verify>`
### `nuvira lifecycle attach`

Attach a verified evidence manifest to a GitHub pull request, then record the delivery

   - flags: `--by <by>, --dir <dir>, --dry-run, --json, --pr <pr>, --repo <repo>, --signing-key <signing_key>, --trusted-key <trusted_key>`
### `nuvira lifecycle merge-check`

Answer whether a pull request has a verified, settled evidence delivery; exits 1 when it does not

   - flags: `--dir <dir>, --json, --pr <pr>, --signing-key <signing_key>, --trusted-key <trusted_key>`
### `nuvira lifecycle outbox`

List evidence queued for delivery, or settle an entry after it was delivered

   - flags: `--by <by>, --dir <dir>, --json, --note <note>, --settle <settle>`
### `nuvira lifecycle failures`

List every failure class and the recovery path that changes its outcome

   - flags: `--json`
### `nuvira lifecycle migrate`

Map state written before the current checkpoint contract onto it, or refuse it with the reason; dry run unless --apply

   - flags: `--apply, --dir <dir>, --json`
### `nuvira lifecycle runs`

List lifecycle runs from their durable state (optionally filtered by definition/version), show one run’s stages, gates and artifact hashes, or open one artifact’s verified payload

   - flags: `--artifact <artifact>, --definition <definition>, --definition-hash <definition_hash>, --definition-version <definition_version>, --dir <dir>, --json, --snapshot <snapshot>, --trusted-key <trusted_key>`
### `nuvira lifecycle queue`

List blocked findings across runs: pending waivers, active or expired waivers, and blocks no waiver may cover

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle events`

Query one run’s ordered stage events, with retry/skip/gate-refusal/waiver comparison, attempt lineage and optional filters

   - flags: `--dir <dir>, --index <index>, --json, --limit <limit>, --stage <stage>, --type <type>`
### `nuvira lifecycle metrics`

Compute §17.3 lifecycle metrics from recorded runs; metrics with no supporting receipt print NOT MEASURED and why

   - flags: `--dir <dir>, --json, --since <since>`
### `nuvira lifecycle replay`

Re-derive one run’s definition/lock identity, status, completions, block, artifact hashes, gate verdicts and waivers from its event receipt and compare it with the recorded state

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle waive`

Record a named, scoped, expiring waiver for the finding that blocked a run

   - flags: `--by <by>, --dir <dir>, --expires <expires>, --finding <finding>, --json, --reason <reason>, --signing-key <signing_key>`
### `nuvira lifecycle patch`

Open a run’s recorded worktree patch, report whether it is reviewable, and check or re-apply it from its base commit

   - flags: `--artifact <artifact>, --check, --diff, --dir <dir>, --into <into>, --json, --max-lines <max_lines>, --paths <paths>, --trusted-key <trusted_key>`
### `nuvira lifecycle pack`

Sign, install and inspect lifecycle packs — a definition plus adapter bindings, installed only from a trust-anchored signature

### `nuvira lifecycle pack sign`

Sign a pack directory (manifest.json + lifecycle.json) and write pack.sig

   - flags: `--json, --out <out>, --signing-key <signing_key>`
### `nuvira lifecycle pack install`

Verify a signed pack against trust anchors and install it (at most shadow in this build)

   - flags: `--dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle pack list`

List installed lifecycle packs and report install directories that cannot be read

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle pack show`

Show one installed pack’s identity, activation and declared bindings

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle pack approve`

Sign a time-boxed approval to promote an installed pack to enforce; a person, a key and an expiry

   - flags: `--by <by>, --dir <dir>, --expires <expires>, --json, --out <out>, --signing-key <signing_key>`
### `nuvira lifecycle pack promote`

Apply a signed, anchored, unexpired approval so an installed pack may run at enforce; the install record is not rewritten

   - flags: `--approval <approval>, --dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle pack revoke`

Record a local, append-only revocation; install, run and promote refuse the pack afterwards

   - flags: `--by <by>, --dir <dir>, --json, --reason <reason>`
### `nuvira lifecycle pack revocations`

List the local revocation log, and export or import a signed list so another machine refuses the same packs

### `nuvira lifecycle pack revocations list`

Print the local revocation log and any record that cannot be read

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle pack revocations export`

Sign the local revocation log as a list another machine can verify and import

   - flags: `--dir <dir>, --json, --organization <organization>, --out <out>, --signing-key <signing_key>`
### `nuvira lifecycle pack revocations import`

Verify a signed revocation list against trust anchors and append what is new

   - flags: `--dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle pack revocations status`

Show the verified revocation state for an organization and whether policy gates promotion on it

   - flags: `--dir <dir>, --json, --organization <organization>`
### `nuvira lifecycle pack trust`

Show the organization trust overlay (.nuvira/lifecycle-trust.json): which signing keys are org-trusted

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle pack audit`

Export a signed audit of pack installs, promotions, expiries, revocations, quarantine, trust and policy, and verify one

### `nuvira lifecycle pack audit export`

Write one signed audit document from the durable pack records

   - flags: `--dir <dir>, --format <format>, --json, --organization <organization>, --out <out>, --signing-key <signing_key>`
### `nuvira lifecycle pack audit verify`

Verify a signed audit document against trust anchors

   - flags: `--json, --trusted-key <trusted_key>`
### `nuvira lifecycle pack audit diff`

Verify two audit documents against the same anchors and report events added, removed or changed between them

   - flags: `--json, --trusted-key <trusted_key>`
### `nuvira lifecycle pack export`

Write one portable, verifiable pack bundle (install record + document + signature)

   - flags: `--dir <dir>, --json, --out <out>`
### `nuvira lifecycle pack import`

Verify a pack bundle against trust anchors and install it

   - flags: `--dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle capability`

Manage capability packages in .nuvira/capabilities: install, approve, enable, check, upgrade, roll back, export, import and uninstall (no execution)

### `nuvira lifecycle capability install`

Install the capability package in a directory after strict validation, and make its version active

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle capability upgrade`

Install the version a package directory declares and make it active (the manifest version decides whether it is new)

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle capability list`

List installed capability packages with the active version and its predecessor

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle capability inspect`

Show one package at its active or a named version, including whether its installed bytes still verify

   - flags: `--dir <dir>, --json, --pkg-version <pkg_version>`
### `nuvira lifecycle capability rollback`

Make a previously installed version active again, after re-hashing the bytes it restores

   - flags: `--backup <backup>, --dir <dir>, --json, --to <to>`
### `nuvira lifecycle capability export`

Write one installed version as a single verifiable JSON bundle, after re-hashing the installed bytes

   - flags: `--author <author>, --dir <dir>, --json, --out <out>, --pkg-version <pkg_version>, --signing-key <signing_key>`
### `nuvira lifecycle capability import`

Verify a capability bundle and install it; an edited bundle fails its digest instead of installing

   - flags: `--allow-unsigned, --dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle capability uninstall`

Remove one installed version, or every version with --purge; the directory it was installed from is never touched

   - flags: `--dir <dir>, --force, --json, --pkg-version <pkg_version>, --purge`
### `nuvira lifecycle capability approve`

Record a named operator approval of the active version, after re-hashing its bytes (any version change clears it)

   - flags: `--by <by>, --dir <dir>, --json`
### `nuvira lifecycle capability enable`

Enable the approved active version; refused when the active version is not the approved one

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle capability disable`

Disable the active version without removing it; always available and idempotent

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle capability check`

Ask the runtime gate whether one call is allowed: approved, enabled, verified and inside the declared permissions (R3.5)

   - flags: `--command <command>, --dir <dir>, --host <host>, --json, --mcp <mcp>, --read <read>, --secret <secret>, --write <write>`
### `nuvira lifecycle capability diff`

Show the permission difference between two installed versions (default: the recorded previous version → the active one)

   - flags: `--dir <dir>, --from <from>, --json, --to <to>`
### `nuvira lifecycle capability entrypoint`

Resolve one declared entrypoint after the state gate, refusing symlinks and real paths outside the installed version

   - flags: `--dir <dir>, --json, --kind <kind>`
### `nuvira lifecycle capability run`

Run one DECLARED command through the runtime gate: no shell, workspace cwd, scrubbed env, timeout and output cap

   - flags: `--arg <arg>, --command <command>, --cwd <cwd>, --dir <dir>, --json, --timeout <timeout>`
### `nuvira lifecycle policy`

Inspect the layered lifecycle policy: platform > org > project > user > package, where a lower layer may tighten but never weaken

### `nuvira lifecycle policy bundle`

Sign and install sequenced policy layers, and report drift from the installed bundle

### `nuvira lifecycle policy bundle export`

Sign the current org/project/user policy layers as one sequenced bundle

   - flags: `--dir <dir>, --json, --organization <organization>, --out <out>, --previous-digest <previous_digest>, --sequence <sequence>, --signing-key <signing_key>`
### `nuvira lifecycle policy bundle verify`

Verify a bundle signature, layer digests and resolved snapshot against an anchor

   - flags: `--json, --trusted-key <trusted_key>`
### `nuvira lifecycle policy bundle import`

Verify a bundle and install its layers if the sequence continues this machine's cursor

   - flags: `--dir <dir>, --json, --trusted-key <trusted_key>`
### `nuvira lifecycle policy bundle status`

Report whether the on-disk layers still match the installed signed bundle

   - flags: `--dir <dir>, --json, --strict`
### `nuvira lifecycle policy show`

Resolve the policy layers and print which layer set each requirement

   - flags: `--dir <dir>, --json`
### `nuvira lifecycle fleet`

Write and read lifecycle fleet reports without a server; signed reports bind to a local machine registry until G2.1 enrollment/heartbeat exists

### `nuvira lifecycle fleet report`

Write this machine's revocation, policy and pack state as a report file

   - flags: `--dir <dir>, --json, --machine <machine>, --organization <organization>, --out <out>, --signing-key <signing_key>`
### `nuvira lifecycle fleet status`

Answer which machines are behind from carried reports; coverage is printed with every answer

   - flags: `--dir <dir>, --json, --machine-trust <machine_trust>, --max-staleness-hours <max_staleness_hours>, --organization <organization>, --reference <reference>, --report-interval-minutes <report_interval_minutes>, --roster <roster>, --strict, --trusted-key <trusted_key>`
### `nuvira lifecycle fleet identity`

Generate a local machine key; enrollment in .nuvira/fleet-machines.jsonl is a separate operator act

### `nuvira lifecycle fleet identity init`

Generate an ed25519 machine keypair; the public half is what an operator enrolls

   - flags: `--json, --out <out>`
### `nuvira lifecycle fleet enroll`

Record an operator trust decision binding a machine name to a public key (local, not a remote enrollment token)

   - flags: `--by <by>, --dir <dir>, --json, --machine <machine>, --organization <organization>, --public-key <public_key>`
### `nuvira lifecycle fleet revoke`

Append a machine-key revocation; reports from that key stop counting as current

   - flags: `--by <by>, --dir <dir>, --json, --machine <machine>, --reason <reason>`
### `nuvira lifecycle fleet trust`

Print the local machine enrollment registry and every unreadable record

   - flags: `--dir <dir>, --json, --machine-trust <machine_trust>`
### `nuvira lifecycle fleet transport`

Publish a signed fleet head with digest-addressed reports, and pull one over HTTP

### `nuvira lifecycle fleet transport publish`

Write head.json and objects/<digest>.json for a directory of signed reports

   - flags: `--dir <dir>, --json, --organization <organization>, --out <out>, --previous-digest <previous_digest>, --reports <reports>, --sequence <sequence>, --signing-key <signing_key>`
### `nuvira lifecycle fleet transport pull`

Verify a remote head and download every digest-addressed report

   - flags: `--dir <dir>, --json, --organization <organization>, --out <out>, --trusted-key <trusted_key>, --url <url>`
### `nuvira lifecycle fleet transport watch`

Pull on an interval, retrying transient failures until stopped

   - flags: `--dir <dir>, --fail-after <fail_after>, --interval-seconds <interval_seconds>, --json, --lock-file <lock_file>, --log-file <log_file>, --log-keep <log_keep>, --log-max-bytes <log_max_bytes>, --max-pulls <max_pulls>, --organization <organization>, --out <out>, --state-file <state_file>, --trusted-key <trusted_key>, --url <url>`
### `nuvira lifecycle fleet transport verify`

Verify a local head file against an out-of-band distribution key

   - flags: `--json, --trusted-key <trusted_key>`
### `nuvira lifecycle fleet transport service`

Install fleet pull as a Linux systemd, macOS launchd or Windows SCM service

### `nuvira lifecycle fleet transport service status`

Show supervisor state and the last heartbeat/pull attempt

   - flags: `--json`
### `nuvira lifecycle fleet transport service restart`

Ask the OS supervisor to restart the service

   - flags: `--json`
### `nuvira lifecycle fleet transport service uninstall`

Stop and remove the service; state is preserved unless --purge is passed

   - flags: `--json, --purge`
### `nuvira lifecycle fleet transport service install`

Install the OS service (requires root/Administrator)

   - flags: `--dry-run, --group <group>, --interval-seconds <interval_seconds>, --json, --organization <organization>, --out <out>, --trusted-key <trusted_key>, --url <url>, --user <user>`
### `nuvira lifecycle pause`

Ask a live run to pause at its next stage boundary; the checkpoint stays resumable

   - flags: `--by <by>, --dir <dir>, --json, --reason <reason>`
### `nuvira lifecycle cancel`

Ask a live run to stop at its next stage boundary and mark it cancelled (terminal)

   - flags: `--by <by>, --dir <dir>, --json, --reason <reason>`
### `nuvira governance`

Authority controls: signed approvals, the approver registry, two-key role changes, autonomy promotion/demotion/revocation — dry by design, attributed by signature

### `nuvira governance keygen`

Generate an ed25519 approval keypair for one person

   - flags: `--json, --name <name>, --out <out>`
### `nuvira governance approve`

Sign a short-lived approval assertion with your own private key

   - flags: `--action <action>, --key <key>, --out <out>, --principal <principal>, --subject <subject>, --ttl <ttl>`
### `nuvira governance approvers`

List or add approver keys (the governance trust root)

### `nuvira governance approvers list`

List registered approver keys

   - flags: `--json`
### `nuvira governance approvers add`

Register an approver public key (first key needs --bootstrap; later keys need owner)

   - flags: `--bootstrap, --key <key>, --principal <principal>, --role <role>`
### `nuvira governance role`

Assign or remove RBAC roles (requires owner; owner changes need a second signature)

### `nuvira governance role grant`

Assign a role to a user

   - flags: `--actor <actor>, --approval <approval>`
### `nuvira governance role revoke`

Remove a user's role assignment

   - flags: `--actor <actor>, --approval <approval>`
### `nuvira governance role list`

List role assignments and what the current identity may do

### `nuvira governance autonomy`

Inspect or change what a capability is allowed to do; demotion and revocation never need approval

### `nuvira governance autonomy status`

Show every capability with a recorded level

   - flags: `--capability <capability>, --json, --requested <requested>`
### `nuvira governance autonomy promote`

Raise a capability one level, with evidence (and an owner signature for enforce/autonomous)

   - flags: `--actor <actor>, --approval <approval>, --capability <capability>, --escapes <escapes>, --evidence <evidence>, --human-audit, --reason <reason>, --runs <runs>, --to <to>, --trust <trust>`
### `nuvira governance autonomy demote`

Lower a capability immediately; no approval is required for a safety action

   - flags: `--actor <actor>, --capability <capability>, --reason <reason>, --to <to>`
### `nuvira governance autonomy revoke`

Revoke a capability to observe-only; needs no approval and is kept in the event log forever

   - flags: `--actor <actor>, --capability <capability>, --reason <reason>`
### `nuvira governance audit`

Verify and read the hash-chained governance record

   - flags: `--json`
### `nuvira run`

Execute a shell command and show output (lightweight alternative to the full pipeline)

   - flags: `--timeout <timeout>, --verbose`
### `nuvira workflow`

Run, manage, and share workflow templates

### `nuvira workflow list`

Show available workflow templates (built-in + installed)

### `nuvira workflow run`

Run a workflow template

   - flags: `--dry-run, --durable, --json, --model <model>, --provider <provider>, --run-id <run_id>, --verbose`
### `nuvira workflow resume`

Resume a failed or interrupted durable workflow run

   - flags: `--dry-run, --json, --model <model>, --provider <provider>, --verbose`
### `nuvira workflow cancel`

Ask a live durable workflow run to stop at its next node boundary

   - flags: `--reason <reason>`
### `nuvira workflow search`

Search the GitHub workflow template registry

   - flags: `--refresh`
### `nuvira workflow install`

Install a workflow template from the GitHub registry

### `nuvira workflow publish`

Prepare a local workflow template for publishing to the registry

### `nuvira workflow info`

Show detailed information about a registry template

### `nuvira workflow ir`

Compile a workflow template into validated, deterministic workflow IR

   - flags: `--json`
### `nuvira workflow runs`

List durable workflow runs

   - flags: `--json, --root <root>`
### `nuvira workflow run-show`

Inspect one durable workflow run

   - flags: `--json, --root <root>`
### `nuvira workflow upgrade`

Check for and apply template upgrades from the registry

### `nuvira capability`

Discover what the agent can do — tools, skills, workflows, agents, lifecycles, MCP

### `nuvira capability list`

List every indexed capability (read-only)

   - flags: `--json, --kind <kind>`
### `nuvira capability search`

Search the unified capability index

   - flags: `--json, --kind <kind>, --limit <limit>`
### `nuvira capability inspect`

Show one capability contract — inputs, effect, requirements, provenance

   - flags: `--json`
### `nuvira capability run`

Run a workflow capability through the durable, resumable engine

   - flags: `--dry-run, --json, --model <model>, --provider <provider>, --run-id <run_id>, --verbose`
### `nuvira capability doctor`

Check Docker, git, disk, and data-root/workspace permissions — read-only

   - flags: `--json`
### `nuvira routing`

Inspect routing decisions, SLOs and incident runbooks

### `nuvira routing runbook`

Show an incident runbook (exhaustion, bad-catalog-entry, consent-misfire, budget-breach, parity-diff)

### `nuvira routing slo`

Measure routing/failover p99 from the live audit and print the gate

   - flags: `--json, --limit <limit>`
### `nuvira routing receipt`

Print the nth most recent routing decision as a receipt

   - flags: `--json`
### `nuvira routing counterfactual`

What would the policy have picked if this model were denied?

   - flags: `--limit <limit>`
### `nuvira whatsapp`

WhatsApp bridge (Baileys) — pair a personal number via QR and check status (I8)

### `nuvira whatsapp pair`

Pair WhatsApp (personal number — no Meta Business account, no paid API)

   - flags: `--phone <phone>, --timeout <timeout>`
### `nuvira whatsapp status`

Show bridge session path + pairing state

### `nuvira whatsapp contacts`

List resolvable contacts (mapping file + learned) — connects briefly to learn names from live traffic

   - flags: `--timeout <timeout>`
### `nuvira whatsapp contact`

Manage the WhatsApp contact-name mapping (send by name: nuvira gateway send whatsapp:<Name> "message")

### `nuvira whatsapp contact add`

Map a display name to a number (E.164, no +): nuvira whatsapp contact add Name 919876543210

### `nuvira whatsapp contact remove`

Remove a mapped contact name

### `nuvira plugins`

Manage provider plugins, agent plugins, and workflow templates

### `nuvira plugins list`

List all discovered plugins and workflows

### `nuvira plugins scan`

Force re-scan all plugin directories

### `nuvira learn`

Self-improvement system — agent stats, patterns, and optimization

### `nuvira learn stats`

Show per-agent performance statistics

### `nuvira learn patterns`

Show extracted coding patterns

   - flags: `--extract, --model <model>, --provider <provider>`
### `nuvira learn lessons`

Show failure lessons — what past runs learned from mistakes

   - flags: `--backfill, --extract, --model <model>, --provider <provider>`
### `nuvira learn provenance`

Verify observation → lesson → benchmark evidence links

   - flags: `--json`
### `nuvira learn grid-lessons`

Distil cited lessons from a Grid program’s failed packets (operator-triggered)

   - flags: `--json, --model <model>, --provider <provider>, --root <root>`
### `nuvira learn retention`

Plan or apply retention tiers over the observation stream

   - flags: `--apply, --by <by>, --json, --reason <reason>`
### `nuvira learn recall`

Retrieve observations with their exact evidence pointers

   - flags: `--deleted, --json, --limit <limit>, --outcome <outcome>, --repo <repo>, --since <since>, --surface <surface>`
### `nuvira learn optimize`

Generate optimized model-to-agent routing recommendations

### `nuvira learn status`

Show overall self-improvement status

### `nuvira learn clear`

Reset all learning data (stats, patterns, memory)

   - flags: `--force`
### `nuvira learn compare`

Compare benchmark results between two models

   - flags: `--all, --last`
### `nuvira learn feedback`

Rate a trajectory or view feedback statistics

   - flags: `--comment <comment>, --rating <rating>, --stats, --trajectory <trajectory>`
### `nuvira learn quality`

Show pattern quality and decay metrics

   - flags: `--details`
### `nuvira learn gc`

Garbage-collect low-quality patterns

   - flags: `--dry-run`
### `nuvira init`

Scaffold a new project from a template

   - flags: `--list, --model <model>, --provider <provider>, --template <template>, --template-dir <template_dir>`
### `nuvira stats`

View usage statistics and cost tracking

### `nuvira stats cost`

Show API cost tracking details

   - flags: `--clear`
### `nuvira stats cost reconcile`

Compare this ledger to a provider's OWN invoice for a window (the only 'actual' figure)

   - flags: `--amount <amount>, --days <days>, --declare-tier [declare_tier], --json, --note <note>, --provider <provider>, --since <since>, --until <until>`
### `nuvira stats cost bill`

Ask each provider for its OWN spend/balance figure (live; DeepSeek, OpenRouter, OpenAI, Anthropic)

   - flags: `--days <days>, --json, --provider <provider>`
### `nuvira stats cost reprice`

Re-price legacy ledger rows with the ONE price source; drop test rows (dry run by default)

   - flags: `--apply, --file <file>, --json, --keep-test-rows`
### `nuvira stats history`

Show conversation history statistics

### `nuvira history`

Browse and search conversation history

### `nuvira history list`

Show all saved conversations

   - flags: `--limit <limit>`
### `nuvira history search`

Search conversations by keyword or semantic similarity

   - flags: `--limit <limit>, --semantic`
### `nuvira history show`

Show a specific conversation

### `nuvira history clear`

Clear all conversation history

### `nuvira history prune`

Remove conversations older than the retention period

   - flags: `--days <days>`
### `nuvira history reindex`

Rebuild the semantic search index for all past conversations (embeds each session for vector search)

### `nuvira skill`

Manage and run compiled skills — reusable execution plans derived from past trajectories

### `nuvira skill list`

List all compiled skills

   - flags: `--quality <quality>`
### `nuvira skill show`

Show detailed skill definition

### `nuvira skill run`

Run a skill — resolves parameters and invokes the multi-agent pipeline

   - flags: `--auto-route, --dry-run, --memory, --model <model>, --params <params>, --provider <provider>, --verbose`
### `nuvira skill compile`

Force skill compilation from stored trajectories

   - flags: `--model <model>, --provider <provider>`
### `nuvira skill search`

Search skills by name, tag, or description

### `nuvira skill gc`

Garbage-collect low-quality skills

   - flags: `--dry-run`
### `nuvira skill quality`

Show skill quality and decay metrics

   - flags: `--details`
### `nuvira skill clear`

Remove all compiled skills

   - flags: `--force`
### `nuvira skills`

Skills hub — search, install, update, and audit community skills (J3)

### `nuvira skills search`

Search all configured skill registries (I7 P1 multi-source)

   - flags: `--refresh, --source <source>`
### `nuvira skills install`

Install a skill from the configured registries into <project>/.agents/skills/ (sandboxed, checksummed)

   - flags: `--project <project>, --source <source>`
### `nuvira skills uninstall`

Uninstall a skill: removes .agents/skills/<name> and its provenance record

   - flags: `--project <project>`
### `nuvira skills update`

Update installed skills to newer registry versions (checksum-verified)

   - flags: `--project <project>`
### `nuvira skills bundle`

P6b — skill bundles: group skills under one id and load them together (Hermes parity)

   - flags: `--create, --delete, --description <description>, --name <name>, --skills <skills>`
### `nuvira skills list`

List installed skills with provenance (origin: registry vs local)

   - flags: `--lint, --origin <origin>, --project <project>`
### `nuvira gateway`

Multi-channel gateway — talk to the agent from Telegram/Discord/Slack/WhatsApp/Email/Signal (J1)

### `nuvira gateway status`

Show configured adapters and reachable channels

### `nuvira gateway send`

Send a message to a channel alias or platform:channelId

### `nuvira gateway send-media`

Send a media file (image/video/audio/document) — type from the file extension; WhatsApp/Telegram/Discord

   - flags: `--caption <caption>`
### `nuvira gateway alias`

Manage channel aliases

### `nuvira gateway alias add`

Register an alias: nuvira gateway alias add ops slack C0123

### `nuvira gateway alias remove`

Remove an alias

### `nuvira gateway contact`

Manage contacts for outbound messaging (name → platform:id resolution)

### `nuvira gateway contact list`

List all contacts with status, platform, and ID

   - flags: `--pending, --platform <platform>`
### `nuvira gateway contact approve`

Approve a contact for outbound messaging

   - flags: `--platform <platform>`
### `nuvira gateway contact reject`

Reject a contact (block outbound messages)

   - flags: `--platform <platform>`
### `nuvira gateway contact delete`

Delete a contact permanently

   - flags: `--platform <platform>`
### `nuvira gateway contact add`

Manually add a contact (e.g. nuvira gateway contact add Anuj telegram 616825477)

   - flags: `--phone <phone>`
### `nuvira gateway delivery`

Show the delivery ledger (failed sends awaiting retry) and optionally drain it

   - flags: `--flush`
### `nuvira gateway logs`

Show the structured gateway log (send failures, refused senders, pipeline outcomes)

   - flags: `--event <event>, --limit <limit>, --path`
### `nuvira gateway history`

Manage per-contact conversation history (gateway chat memory)

### `nuvira gateway history list`

List all stored conversations with last message preview

   - flags: `--platform <platform>`
### `nuvira gateway history show`

Show conversation history for a contact (e.g. nuvira gateway history show whatsapp:918800663237)

   - flags: `--limit <limit>`
### `nuvira gateway history clear`

Clear conversation history for a contact

### `nuvira gateway history prune`

Remove conversations older than 7 days

### `nuvira gateway start`

Run all configured adapters in the foreground (Ctrl-C to stop; --supervise auto-restarts on crash)

   - flags: `--host <host>, --no-events, --port <port>, --supervise`
### `nuvira gateway stop`

Stop a running gateway gracefully (SIGTERM — from any terminal)

   - flags: `--port <port>`
### `nuvira gateway setup`

Interactive setup wizard for a messaging platform (e.g. nuvira gateway setup telegram)

### `nuvira omniroute`

Start / stop / inspect the external OmniRoute AI gateway (default port 20128)

### `nuvira omniroute status`

Probe the OmniRoute gateway and report whether it is reachable

### `nuvira omniroute start`

Start the OmniRoute gateway in the background and wait for it to answer

### `nuvira omniroute stop`

Stop the running OmniRoute gateway

### `nuvira motion`

Create and inspect animated videos — code-authored, rendered frame-accurately. No model is needed: a preset plus your data is a render.

### `nuvira motion list`

Show the renders in this workspace (the default action)

   - flags: `--limit <limit>`
### `nuvira motion presets`

List the ready-made scenes and what data each one needs

### `nuvira motion doctor`

Check that this machine can render (chromium for frames, ffmpeg to encode)

### `nuvira motion render`

Render a video now — from a preset, your own HTML animation, or your own renderer's frames

   - flags: `--accent <accent>, --aspect <aspect>, --audio <audio>, --data <data>, --duration <duration>, --format <format>, --fps <fps>, --frames <frames>, --frames-pattern <frames_pattern>, --height <height>, --html <html>, --kicker <kicker>, --narration <narration>, --out <out>, --preset <preset>, --renderer <renderer>, --renderer-cwd <renderer_cwd>, --subtitle <subtitle>, --title <title>, --unit <unit>, --voice <voice>, --width <width>`
### `nuvira motion revise`

Re-render an existing render (re-runs the recorded renderer for a frame sequence)

   - flags: `--allow-renderer-change, --audio <audio>, --duration <duration>, --format <format>, --fps <fps>, --narration <narration>, --preview, --renderer <renderer>, --renderer-cwd <renderer_cwd>`
### `nuvira motion inspect`

Render a contact sheet of keyframes — one image you can look at before delivering

   - flags: `--duration <duration>, --fps <fps>, --frames <frames>, --frames-pattern <frames_pattern>, --html <html>, --out <out>, --tile-width <tile_width>, --tiles <tiles>`
### `nuvira motion open`

Open a render in the OS viewer (the latest one when no id is given)

### `nuvira model`

Manage inference providers and models — switch, list, inspect, and recommend

### `nuvira model list` (aliases: `ls`)

List all providers and their configuration status

   - flags: `--all, --json`
### `nuvira model switch`

Switch active provider/model (interactive or via argument). Use `auto` for smart routing

   - flags: `--model <model>, --provider <provider>`
### `nuvira model info`

Show current active provider and model configuration

   - flags: `--verbose`
### `nuvira model recommend`

Show model routing recommendations

### `nuvira model explain`

Explain Auto model routing — why a provider/model would be picked for a task

   - flags: `--agent <agent>, --context-tokens <context_tokens>, --exclude-provider <exclude_provider>, --json, --since <since>`
### `nuvira model health`

Quick health check for the currently active provider

   - flags: `--provider <provider>, --verbose`
### `nuvira model bandit`

Show learning-router bandit state (Thompson-sampling priors per provider × complexity bucket). Action: reset

   - flags: `--json`
### `nuvira model ml`

Show the ML task-similarity router state (learned outcomes per provider, kNN over task features). Action: reset

   - flags: `--json`
### `nuvira model quota`

Show the central quota ledger (tokens/requests per provider × model, reset windows, parked state). Actions: reset | set <provider> | clear <provider>

   - flags: `--cost-usd <cost_usd>, --json, --requests <requests>, --tokens <tokens>, --window-ms <window_ms>`
### `nuvira benchmark`

Run standardized model benchmarks against coding tasks

### `nuvira benchmark run`

Run the benchmark suite

   - flags: `--budget <budget>, --format <format>, --model <model>, --provider <provider>, --routing, --tasks <tasks>`
### `nuvira benchmark list`

List available benchmark tasks

### `nuvira benchmark results`

Show previous benchmark results

   - flags: `--compare, --format <format>, --last`
### `nuvira benchmark clear`

Clear all benchmark data

### `nuvira eval`

Run the Agent-Nuvira evaluation framework — measures if the agent is actually improving

### `nuvira eval run`

Run the evaluation suite

   - flags: `--budget <budget>, --engine <engine>, --format <format>, --keep-workspaces, --model <model>, --pace, --provider <provider>, --routing, --suite <suite>, --tasks <tasks>`
### `nuvira eval parity`

Measure the capability gap: run the hard tasks under balanced AND max, then compare

   - flags: `--engine <engine>, --model <model>, --provider <provider>, --tasks <tasks>`
### `nuvira eval verify-seeds`

Prove every seeded bug is genuinely broken (and genuinely fixable) — no provider needed

   - flags: `--tasks <tasks>`
### `nuvira eval list`

List available eval tasks

### `nuvira eval results`

Show previous eval runs

   - flags: `--compare, --format <format>, --last`
### `nuvira eval score`

Show the evaluation scoring rules

### `nuvira eval clear`

Clear all eval data

### `nuvira sandbox`

Manage Docker sandbox isolation for code execution

### `nuvira sandbox status`

Check Docker availability and sandbox status

### `nuvira sandbox config`

Show or update sandbox configuration

   - flags: `--cpu <cpu>, --disable, --disk <disk>, --enable, --image <image>, --memory <memory>, --network, --timeout <timeout>`
### `nuvira sandbox images`

List available pre-defined sandbox images

### `nuvira sandbox run`

Run a command inside a new sandbox container

   - flags: `--cpu <cpu>, --image <image>, --memory <memory>, --network, --project <project>, --timeout <timeout>`
### `nuvira sandbox cleanup`

Destroy all active sandbox containers

### `nuvira doctor`

Run diagnostic checks on all provider configurations and system health

   - flags: `--enterprise, --fix, --nuvira, --provider <provider>, --verbose, --watch`
### `nuvira memory`

Manage agent memory store — compression, pruning, and optimization

### `nuvira memory stats`

Show memory store statistics

### `nuvira memory optimize`

Run automatic memory compression and pruning

   - flags: `--aggressive, --dry-run`
### `nuvira memory prune`

Prune old or low-quality trajectories

   - flags: `--max-age <max_age>, --max-count <max_count>, --min-score <min_score>, --verbose`
### `nuvira memory summarize`

Summarize old trajectories by merging similar ones

   - flags: `--retention <retention>, --verbose`
### `nuvira memory info`

Show detailed compression analysis

### `nuvira memory backend`

Show the active vector-search backend and why it was chosen

   - flags: `--check`
### `nuvira memory list`

List all memory entries (facts, preferences, lessons, observations)

   - flags: `--limit <limit>, --type <type>`
### `nuvira memory search`

Search memory entries by content

   - flags: `--limit <limit>, --type <type>`
### `nuvira memory add`

Add a memory entry

   - flags: `--tags <tags>, --type <type>`
### `nuvira memory delete`

Delete a memory entry by ID

### `nuvira memory export`

Export all memories to a JSON file

   - flags: `--output <output>`
### `nuvira memory import`

Import memories from a JSON file

   - flags: `--merge`
### `nuvira memory facts`

Fact & preference memory (project-scoped, cross-session)

### `nuvira memory facts list`

List facts, optionally for a project (git slug or cwd:<hash>)

   - flags: `--project <project>`
### `nuvira memory facts add`

Manually store a fact for the current project

   - flags: `--project <project>, --tags <tags>`
### `nuvira memory facts stats`

Show fact-store statistics

### `nuvira memory clear`

Clear all stored trajectories and reset memory

   - flags: `--force`
### `nuvira dashboard`

Launch the web-based dashboard for visualizing agent execution and system status

   - flags: `--build, --cwd <cwd>, --force, --gateway-port <gateway_port>, --host <host>, --keep-gateway, --no-gateway, --no-open, --port <port>`
### `nuvira dashboard stop`

Stop a running dashboard gracefully (SIGTERM — from any terminal)

   - flags: `--port <port>`
### `nuvira workspace`

Workspace process control — resolve an owner, stop it gracefully, verify the exit

### `nuvira workspace process`

Inspect and gracefully stop workspace processes (the blessed alternative to kill -9)

### `nuvira workspace process list`

List dev-server / test-runner processes with their pids

   - flags: `--json`
### `nuvira workspace process stop`

Stop a process gracefully: SIGTERM, grace window, then SIGKILL only if needed

   - flags: `--grace <grace>, --pid <pid>, --port <port>`
### `nuvira agent`

Scaffold and manage custom agent-nuvira agents

### `nuvira agent create`

Create a new custom agent project from a template

   - flags: `--agent-name <agent_name>, --description <description>, --dir <dir>`
### `nuvira agent list`

List all discovered custom agent plugins

### `nuvira agent info`

Show details about a discovered agent plugin

### `nuvira federation`

Connect to and manage remote agent instances

### `nuvira federation status`

Show federation connection status and configuration

### `nuvira federation start`

Start the federation server (listens for incoming connections)

   - flags: `--auth <auth>, --daemon, --host <host>, --oidc-public-key <oidc_public_key>, --port <port>, --secret <secret>`
### `nuvira federation connect`

Connect to a remote federation server

   - flags: `--port <port>, --secret <secret>`
### `nuvira federation disconnect`

Disconnect from the remote federation server

### `nuvira federation run`

Run a task on the remote federation server

   - flags: `--agent <agent>, --model <model>, --no-stream, --provider <provider>, --timeout <timeout>`
### `nuvira federation health`

Check the health of the remote federation server

### `nuvira federation config`

Show or update federation configuration

   - flags: `--set-port <set_port>, --set-secret <set_secret>, --show`
### `nuvira federation a2a`

A2A (Agent-to-Agent) protocol — discover and connect to external A2A-compliant agents

### `nuvira federation a2a discover`

Discover an A2A-compliant agent and fetch its AgentCard

### `nuvira federation a2a start`

Start the A2A server (listens for incoming A2A connections)

   - flags: `--host <host>, --port <port>`
### `nuvira federation a2a status`

Check the health and status of a remote A2A agent

### `nuvira federation a2a run`

Delegate a task to a remote A2A-compliant agent

   - flags: `--agent <agent>, --skill <skill>, --timeout <timeout>`
### `nuvira team`

Team collaboration — shared config, git-synced memory, and review workflow

### `nuvira team init`

Initialize team configuration in the working directory

   - flags: `--branch <branch>, --repo <repo>`
### `nuvira team join`

Clone and join an existing team repository

### `nuvira team sync`

Sync team memory with remote (pull latest + push local changes)

### `nuvira team status`

Show team configuration and memory status

### `nuvira team share`

Share local trajectories and patterns with the team

### `nuvira team review`

Manage review bundles — agent PR → review → merge workflow

### `nuvira team review list`

List all review bundles

   - flags: `--limit <limit>`
### `nuvira team review show`

Show a specific review bundle with full details

### `nuvira team review approve`

Approve a review bundle (sets status to approved)

   - flags: `--message <message>`
### `nuvira team review request-changes`

Request changes on a review bundle

### `nuvira team review reject`

Reject a review bundle

### `nuvira team review merge`

Merge an approved review into the working directory

### `nuvira team review scope`

Assign a legacy review bundle to a project explicitly (no files are merged)

   - flags: `--project <project>`
### `nuvira team review create`

Create a review bundle from specified files

   - flags: `--files <files>, --model <model>, --provider <provider>`
### `nuvira sdk`

Create and manage custom agents with the Agent-Nuvira SDK

### `nuvira sdk scaffold`

Generate a new custom agent project

   - flags: `--agent-type <agent_type>, --template <template>`
### `nuvira sdk templates`

List available scaffold templates

### `nuvira sdk info`

Show SDK package info and version

### `nuvira sdk register`

Register a custom agent with the orchestrator

   - flags: `--description <description>, --icon <icon>, --orchestrator-path <orchestrator_path>`
### `nuvira sdk unregister`

Remove a custom agent from the orchestrator

   - flags: `--class-name <class_name>, --orchestrator-path <orchestrator_path>`
### `nuvira provider`

List and check health of all inference providers

### `nuvira provider list`

Show all providers with color-coded status table

   - flags: `--all`
### `nuvira provider health`

Show detailed health checks for one or all providers

   - flags: `--verbose, --watch`
### `nuvira security`

Scan code, prompts, or files for security issues

### `nuvira security scan`

Scan for PII, injection attempts, or dangerous code patterns

   - flags: `--code, --file <file>, --generated, --json, --pii, --prompt, --stdin, --strict`
### `nuvira audit`

Verify and export the tamper-evident (hash-chained) audit trail (P6 M6.3)

### `nuvira audit verify`

Verify hash-chain integrity of audit stores (tamper detection)

   - flags: `--file <file>, --json`
### `nuvira audit export`

Export an audit store as SIEM-friendly CEF lines

   - flags: `--file <file>, --out <out>`
### `nuvira grid`

Inspect and independently verify the Stage 1 program evidence (G1.5/G1.7)

### `nuvira grid plan`

Ask a model to propose a program, validate the DAG, and optionally install it

   - flags: `--base <base>, --budget <budget>, --contract <contract>, --install, --json, --max-packets <max_packets>, --mode <mode>, --model <model>, --name <name>, --out <out>, --program <program>, --provider <provider>, --repo <repo>, --root <root>, --test-command <test_command>, --unformed-by <unformed_by>, --unformed-reason <unformed_reason>`
### `nuvira grid route`

Preview the deterministic governance lane for a change (G1.14a dry-run)

   - flags: `--binary-files <binary_files>, --capability <capability>, --classification <classification>, --diff-lines <diff_lines>, --files <files>, --interface <interface>, --json, --operation <operation>, --risk <risk>, --test-change <test_change>, --trust <trust>, --trust-basis <trust_basis>`
### `nuvira grid run`

Execute an installed program in disposable worktrees; the live checkout is untouched

   - flags: `--approval-policy <approval_policy>, --critical-approval <critical_approval>, --enforce-governance, --fast-test-command <fast_test_command>, --json, --keep-worktrees, --lane <lane>, --max-packets <max_packets>, --max-total-tokens <max_total_tokens>, --max-wall-clock-min <max_wall_clock_min>, --model <model>, --policy <policy>, --protected-branch, --provider <provider>, --rate-card <rate_card>, --repo <repo>, --reviewer-model <reviewer_model>, --reviewer-provider <reviewer_provider>, --root <root>, --spec <spec>, --test-command <test_command>`
### `nuvira grid policy`

Print the governance policy a run would be held to, with its digest (read-only)

   - flags: `--json, --root <root>`
### `nuvira grid bundle`

Write one evidence bundle from a program snapshot

   - flags: `--json, --key-id <key_id>, --out <out>, --root <root>, --sign-key <sign_key>, --signer <signer>`
### `nuvira grid verify`

Verify an evidence bundle without the dashboard or a live broker

   - flags: `--anchors <anchors>, --json, --replay, --require-complete, --require-signature`
### `nuvira grid guard`

Check that a packet lease may edit its declared paths right now (G1.9)

   - flags: `--control-epoch <control_epoch>, --fencing <fencing>, --json, --lease <lease>, --root <root>`
### `nuvira grid observe`

Materialize the append-only per-packet observation stream (G1.8)

   - flags: `--check, --final, --json, --root <root>, --stream <stream>`
### `nuvira grid retention`

Plan observation retention tiers without moving or deleting anything (G1.8/D16)

   - flags: `--deletion-authority <deletion_authority>, --grant-corpus <grant_corpus>, --hold <hold>, --json, --now <now>, --root <root>, --write-manifest`
### `nuvira grid failures`

Derive D1 failure memory from the observation stream (read-only projection)

   - flags: `--json, --root <root>, --write <write>`
### `nuvira grid graph`

Derive the D2 path -> packet -> artifact graph from observations (read-only)

   - flags: `--json, --root <root>, --write <write>`
### `nuvira grid hypotheses`

Derive D3 debugging briefs from failures (unevidenced, never "diagnosed")

   - flags: `--checks <checks>, --json, --root <root>, --write <write>`
### `nuvira grid debugger`

Attach lifecycle receipts to the D5 debugger workbench, read through the control service (read-only)

   - flags: `--json, --lifecycle <lifecycle>, --packet <packet>, --root <root>`
### `nuvira grid waive`

Record a named, scoped, expiring waiver for one review finding

   - flags: `--by <by>, --expires <expires>, --finding <finding>, --json, --key <key>, --policy <policy>, --reason <reason>, --review <review>, --root <root>`
### `nuvira grid approve`

Sign a critical merge approval bound to one program, packet, artifact and base commit

   - flags: `--artifact <artifact>, --base <base>, --by <by>, --expires <expires>, --json, --key <key>, --out <out>, --packet <packet>, --program <program>, --root <root>`
### `nuvira grid approver`

Create grid approver keys and print the registry entry that trusts them

### `nuvira grid approver init`

Generate a 0600 Ed25519 approver key and print its approval-policy entry

   - flags: `--force, --json, --name <name>, --out <out>, --risk-classes <risk_classes>`
### `nuvira grid deescalate`

Record, list, revoke and inspect signed, expiring lane-lowering decisions (G1.14)

### `nuvira grid deescalate grant`

Record a signed de-escalation for one program, packet or path glob

   - flags: `--by <by>, --evidence <evidence>, --expires <expires>, --from <from>, --json, --key <key>, --packet <packet>, --path-glob <path_glob>, --policy <policy>, --reason <reason>, --root <root>, --to <to>`
### `nuvira grid deescalate list`

List the decisions recorded for one program, with status evaluated now

   - flags: `--json, --root <root>`
### `nuvira grid deescalate inspect`

Print one recorded decision, with its signature and status

   - flags: `--root <root>`
### `nuvira grid deescalate revoke`

Revoke a decision so it stops lowering the lane immediately

   - flags: `--by <by>, --json, --reason <reason>, --root <root>`
### `nuvira grid cost`

Attribute spend to attempts and reconcile a closed provider invoice (G1.6)

### `nuvira grid cost record`

Record one attempt/provider/model cost row (idempotent)

   - flags: `--at <at>, --attempt <attempt>, --input-tokens <input_tokens>, --json, --model <model>, --output-tokens <output_tokens>, --provider <provider>, --root <root>, --source <source>, --usd <usd>`
### `nuvira grid cost reconcile`

Compare a program's packet costs with a provider invoice for a closed window

   - flags: `--invoice-usd <invoice_usd>, --json, --note <note>, --provider <provider>, --root <root>, --since <since>, --until <until>`
### `nuvira grid cost show`

Show packet-attributed costs and reconciliation history

   - flags: `--json, --root <root>`
### `nuvira grid cost components`

Report planner/worker/reviewer/coordinator/test cost components (G1.14d; missing = NOT RECORDED)

   - flags: `--json, --root <root>`
### `nuvira grid cost fleet`

Roll up every program in this root by department, provider, model, component, trust tier or capability (G3.4)

   - flags: `--by <by>, --format <format>, --json, --pricing <pricing>, --root <root>, --since <since>, --until <until>`
### `nuvira grid economics`

Report recorded lane economics for a program (GB6; missing values are NOT RECORDED)

   - flags: `--json, --root <root>`
### `nuvira grid benchmark`

Freeze, verify, and gate the GB6 benchmark task set before changing a default lane

### `nuvira grid benchmark freeze`

Freeze a task set before any lane run; writes an immutable digest manifest

   - flags: `--json, --out <out>`
### `nuvira grid benchmark verify`

Recompute a frozen benchmark suite digest without running anything

   - flags: `--json`
### `nuvira grid benchmark plan`

Plan the exact task x lane matrix for a frozen 20/50/100 suite before execution

   - flags: `--json, --out <out>, --tier <tier>`
### `nuvira grid benchmark run`

Execute a frozen campaign matrix through the pinned lanes and write v3 results

   - flags: `--campaign <campaign>, --escaped-defect-detector, --json, --keep-sandboxes, --lanes <lanes>, --model <model>, --out <out>, --pricing <pricing>, --provider <provider>, --reviewer-model <reviewer_model>, --reviewer-provider <reviewer_provider>, --root <root>, --tasks <tasks>, --tier <tier>`
### `nuvira grid benchmark report`

Score a completed 20/50/100 campaign: quality, false passes, escaped defects, cost and speed

   - flags: `--escaped-defects <escaped_defects>, --json, --pricing <pricing>, --require-proof, --root <root>, --suite <suite>`
### `nuvira grid benchmark gate`

Refuse a default-lane decision unless a frozen task set covers direct, fast and governed with quality outcomes

   - flags: `--campaign <campaign>, --escaped-defect-detector, --escaped-defects <escaped_defects>, --json, --pricing <pricing>, --quality <quality>, --root <root>, --suite <suite>`
### `nuvira grid benchmark export`

Write a portable evidence bundle: suite, results, report, gate, rate card and the broker that paid for them

   - flags: `--json, --key-id <key_id>, --out <out>, --pricing <pricing>, --sign-key <sign_key>, --signer <signer>, --suite <suite>`
### `nuvira grid benchmark verify-bundle`

Verify a portable campaign evidence bundle without the machine that made it

   - flags: `--anchors <anchors>, --json, --require-signature`
### `nuvira grid gb1`

GB1 stratified capability benchmark: plan, run and report the direct or governed arm

### `nuvira grid gb1 plan`

Fix the task list for a frozen GB1 tier before execution

   - flags: `--arm <arm>, --json, --out <out>, --tier <tier>`
### `nuvira grid gb1 run`

Run an arm over a frozen GB1 tier and write per-task results

   - flags: `--arm <arm>, --broker <broker>, --campaign <campaign>, --json, --model <model>, --out <out>, --pricing <pricing>, --provider <provider>, --reviewer-model <reviewer_model>, --reviewer-provider <reviewer_provider>, --root <root>, --tasks <tasks>`
### `nuvira grid gb1 report`

Score a GB1 run per task and per stratum; missing tasks are counted

   - flags: `--json, --out <out>, --provenance <provenance>, --suite <suite>`
### `nuvira grid gb3`

GB3 gauntlet through the governed Grid: the fifteen fixtures frozen as packets with reviews

### `nuvira grid gb3 suite`

Freeze the GB3 fixtures as a grid benchmark suite, without running anything

   - flags: `--fixtures <fixtures>, --json, --out <out>, --root <root>, --spec <spec>`
### `nuvira grid gb3 run`

Run frozen GB3 tasks through the governed Grid and write per-task results

   - flags: `--arm <arm>, --broker <broker>, --campaign <campaign>, --fixtures <fixtures>, --json, --max-usd <max_usd>, --model <model>, --out <out>, --pricing <pricing>, --provider <provider>, --reviewer-model <reviewer_model>, --reviewer-provider <reviewer_provider>, --root <root>, --spec <spec>, --tasks <tasks>`
### `nuvira grid capability`

Rotate, revoke and inspect the Ed25519 capability keyset (G4.3)

### `nuvira grid capability list`

Show keys, their status and revoked token count without changing the keyset

   - flags: `--json, --root <root>`
### `nuvira grid capability rotate`

Mint a new active key; the previous key keeps verifying for the grace window

   - flags: `--grace-hours <grace_hours>, --json, --root <root>`
### `nuvira grid capability revoke-key`

Refuse a key from now; tokens it signed stop verifying immediately

   - flags: `--json, --root <root>`
### `nuvira grid capability revoke-token`

Refuse one capability token by its jti without touching the signing key

   - flags: `--json, --root <root>`
### `nuvira grid capability inspect`

Decode a capability token and verify it against this root keyset

   - flags: `--json, --root <root>, --token <token>`
### `nuvira grid node`

Enroll a Stage 2 worker node, serve the node registry, send signed heartbeats and inspect health

### `nuvira grid node token`

Mint a short-lived enrollment token for one organization (single-use by default)

   - flags: `--dir <dir>, --json, --organization <organization>, --ttl-minutes <ttl_minutes>, --uses <uses>`
### `nuvira grid node serve`

Serve /federation/grid/node/register, /heartbeat and /health on the federation envelope

   - flags: `--accept-policy-versions <accept_policy_versions>, --base-repo <base_repo>, --deliver <deliver>, --deliver-every <deliver_every>, --deliver-rebase, --deliver-repo <deliver_repo>, --deliver-test <deliver_test>, --dir <dir>, --host <host>, --policy-version <policy_version>, --port <port>, --secret <secret>, --tls-ca <tls_ca>, --tls-cert <tls_cert>, --tls-key <tls_key>, --tls-require-client-cert, --worker-host <worker_host>, --worker-port <worker_port>`
### `nuvira grid node register`

Sign this node descriptor with a local key and enroll it at a Prime gateway

   - flags: `--ca-cert <ca_cert>, --capabilities <capabilities>, --config <config>, --dir <dir>, --egress <egress>, --group <group>, --hostname <hostname>, --json, --key <key>, --max-classification <max_classification>, --node <node>, --organization <organization>, --policy-version <policy_version>, --prime <prime>, --secret <secret>, --slots <slots>, --token <token>, --trust-tier <trust_tier>`
### `nuvira grid node heartbeat`

Send signed heartbeats from this node, once or continuously

   - flags: `--active-leases <active_leases>, --ca-cert <ca_cert>, --config <config>, --dir <dir>, --every <every>, --fail-after <fail_after>, --json, --key <key>, --lock-file <lock_file>, --log-file <log_file>, --log-keep <log_keep>, --log-max-bytes <log_max_bytes>, --node <node>, --policy-version <policy_version>, --prime <prime>, --secret <secret>, --secret-file <secret_file>, --seq <seq>, --sequence-file <sequence_file>, --slots-free <slots_free>, --state-file <state_file>`
### `nuvira grid node work`

Claim and run packets from a Prime worker gateway as this enrolled node

   - flags: `--base <base>, --ca-cert <ca_cert>, --capabilities <capabilities>, --command <command>, --config <config>, --dir <dir>, --executor <executor>, --json, --key <key>, --max-packets <max_packets>, --model <model>, --node <node>, --poll-every <poll_every>, --prime <prime>, --program <program>, --provider <provider>, --repo <repo>, --slots <slots>, --watch, --worker <worker>`
### `nuvira grid node review`

Record an independent review verdict for a packet artifact from this node

   - flags: `--artifact <artifact>, --ca-cert <ca_cert>, --capability <capability>, --command <command>, --config <config>, --dir <dir>, --findings <findings>, --findings-file <findings_file>, --json, --key <key>, --node <node>, --packet <packet>, --poll-every <poll_every>, --prime <prime>, --program <program>, --round <round>, --show, --verdict <verdict>, --watch, --worker <worker>`
### `nuvira grid node deliver`

Merge accepted packets that an independent review already approved

   - flags: `--dir <dir>, --json, --max <max>, --program <program>, --rebase, --repo <repo>, --test <test>`
### `nuvira grid node retire`

Take a queued packet that can never run out of the claim queue

   - flags: `--dir <dir>, --json, --packet <packet>, --program <program>, --reason <reason>`
### `nuvira grid node list`

Sweep lapsed heartbeats and list registered nodes

   - flags: `--dir <dir>, --json`
### `nuvira grid node revoke`

Revoke a node; later heartbeats are refused

   - flags: `--dir <dir>, --reason <reason>`
### `nuvira grid node promote`

Change an enrolled node's trust grant without re-enrollment

   - flags: `--dir <dir>, --egress <egress>, --json, --max-classification <max_classification>, --operator <operator>, --reason <reason>, --trust-tier <trust_tier>`
### `nuvira grid node service`

Install the heartbeat as a Linux systemd, macOS launchd or Windows SCM service

### `nuvira grid node service status`

Show supervisor state and the last heartbeat/pull attempt

   - flags: `--json`
### `nuvira grid node service restart`

Ask the OS supervisor to restart the service

   - flags: `--json`
### `nuvira grid node service uninstall`

Stop and remove the service; state is preserved unless --purge is passed

   - flags: `--json, --purge`
### `nuvira grid node service install`

Install the OS service (requires root/Administrator)

   - flags: `--config <config>, --dry-run, --group <group>, --interval-seconds <interval_seconds>, --json, --secret-file <secret_file>, --user <user>`
### `nuvira grid schema`

Report the ledger schema version and rehearse its migration (GC6, LS4)

   - flags: `--from <from>, --json, --rehearse, --root <root>`
### `nuvira sbom`

Generate and verify the CycloneDX software bill of materials (P6 M6.6)

   - flags: `--json, --licenses, --out <out>, --reproducible, --sbom <sbom>, --verify`
### `nuvira feedback`

Record, view, and manage user feedback on agent outputs

### `nuvira feedback record`

Record feedback for a trajectory (interactive)

   - flags: `--comment <comment>, --negative, --neutral, --positive`
### `nuvira feedback list`

Show recent feedback entries

   - flags: `--limit <limit>, --trajectory <trajectory>`
### `nuvira feedback stats`

Show aggregated feedback statistics

### `nuvira feedback clear`

Clear all feedback data

### `nuvira nlu`

NLU request understanding — debug intent/entity/action resolution

### `nuvira nlu debug`

Debug how a request is understood (rule path + optional LLM verify)

   - flags: `--llm`
### `nuvira nlu learnings`

Show the routing corrections learned from CONFIRMED misreadings (the agent improving itself)

   - flags: `--forget <forget>, --json`
### `nuvira intent`

Plain-English → CLI routing — resolve an ask into the exact `nuvira` command(s) to run

### `nuvira intent resolve`

Resolve a plain-English ask (e.g. "stop the dashboard", "add Rahul to whatsapp") into CLI commands

   - flags: `--json, --semantic`
### `nuvira intent eval`

Score deterministic vs semantic matching over a labeled ask corpus (novel phrasings included)

   - flags: `--json`
### `nuvira code-map`

Project symbol map — functions, classes, methods with line numbers (AST engine)

   - flags: `--json`
### `nuvira tools`

Inspect the agent tool registry (pipeline + experience tools)

### `nuvira tools list`

List every registered tool (the H1 tool-calling surface)

### `nuvira tools show`

Show a tool's description and input schema

### `nuvira tools toolsets`

List toolset groups (capability gating) with enabled state; enable/disable a group

   - flags: `--disable <disable>, --enable <enable>`
### `nuvira tools install`

Install the optional dependency an optional tool needs (see `nuvira tools optional`)

   - flags: `--package-only`
### `nuvira tools optional`

List tools that are shipped but need an optional dependency installed

### `nuvira parity`

Surface-parity harness — prove the same experience on chat, execute, dashboard, gateway and subagents

### `nuvira parity surfaces`

Compare the surface registry against the real import graph

### `nuvira parity debt`

Check the anti-silo debt ratchet (observed surface debt must equal the frozen list)

### `nuvira parity matrix`

Show every capability × surface and any unproven `supported` claim

### `nuvira parity faults`

List the declared faults the harness can inject, and what each one proves

### `nuvira parity run`

Drive all five surfaces through the real harness and report the verdict

### `nuvira session`

Project-scoped session continuity (debug surface — `continue` is the primary path)

### `nuvira session list`

List recent sessions, optionally filtered by project + time range

   - flags: `--limit <limit>, --project <project>, --since <since>`
### `nuvira session summarize`

Show summary + metadata for one session (transcript: nuvira history show)

### `nuvira session resume`

Run D1 auto-recall for a project and print the recall card

   - flags: `--project <project>, --since <since>`
### `nuvira session coding`

Durable coding sessions — assign, inspect, run and cancel work items

### `nuvira session coding assign`

Create a queued durable coding session for a work item

   - flags: `--agent <agent>, --agent-image <agent_image>, --agent-runner <agent_runner>, --agent-timeout <agent_timeout>, --base-branch <base_branch>, --body <body>, --branch <branch>, --budget <budget>, --check <check>, --check-image <check_image>, --check-runner <check_runner>, --data-root <data_root>, --json, --repo <repo>, --repo-slug <repo_slug>, --source <source>, --step <step>`
### `nuvira session coding list`

List durable coding sessions (read-only)

   - flags: `--data-root <data_root>, --json, --state <state>`
### `nuvira session coding show`

Show one coding session, its plan, checks and hash-chained timeline

   - flags: `--data-root <data_root>, --json`
### `nuvira session coding run`

Claim and run (or resume) a durable coding session

   - flags: `--data-root <data_root>, --dry-run, --json, --model <model>, --provider <provider>, --verbose, --worker <worker>`
### `nuvira session coding resume`

Resume a failed or blocked coding session at its first incomplete step

   - flags: `--data-root <data_root>, --dry-run, --json, --model <model>, --provider <provider>, --verbose, --worker <worker>`
### `nuvira session coding pr`

Preview or publish a GitHub PR with a structured, artifact-backed evidence body

   - flags: `--create, --data-root <data_root>, --draft, --json, --pr <pr>, --remote <remote>, --repo <repo>, --title <title>`
### `nuvira session coding review`

Record an attributed review round; changes requested queue a fix and a check re-run

   - flags: `--approve, --by <by>, --comment <comment>, --data-root <data_root>, --json, --line <line>, --path <path>, --request-changes, --resolution <resolution>, --resolve <resolve>, --summary <summary>`
### `nuvira session coding merge`

Preview or perform the human merge gate for an approved session (default: dry-run)

   - flags: `--by <by>, --data-root <data_root>, --json, --merge, --method <method>`
### `nuvira session coding evidence`

Export a portable, offline-verifiable evidence bundle for one session

   - flags: `--data-root <data_root>, --json, --out <out>`
### `nuvira session coding verify-evidence`

Verify a portable evidence bundle without a dashboard, repository or network

   - flags: `--json`
### `nuvira session coding artifact`

Read one content-addressed artifact and verify its sha256

   - flags: `--data-root <data_root>, --json`
### `nuvira session coding cancel`

Request cancellation; a live session stops at its next step boundary

   - flags: `--by <by>, --data-root <data_root>, --json, --reason <reason>`
### `nuvira state`

Print this project’s tracked state in one read: plan, open sessions, per-file verification debt, git drift

   - flags: `--dir <dir>, --json`
### `nuvira marketplace`

Browse and install community plugins and workflow templates

### `nuvira marketplace browse`

Browse all available marketplace items

   - flags: `--plugins, --refresh, --workflows`
### `nuvira marketplace search`

Search across plugins and workflow templates

### `nuvira marketplace install`

Install a workflow template from the registry

### `nuvira marketplace info`

Show detailed information about a marketplace item

### `nuvira mcp`

Manage MCP (Model Context Protocol) server connections

### `nuvira mcp list`

List all discovered MCP servers and their tools

### `nuvira mcp connect`

Connect to an MCP server

   - flags: `--all`
### `nuvira mcp call`

Call a tool on an MCP server

   - flags: `--args <args>, --server <server>`
### `nuvira mcp info`

Show detailed information for an MCP server

### `nuvira mcp refresh`

Re-discover and reconnect to all MCP servers

### `nuvira mcp catalog`

List MCP capability slots, their variants, and what each one needs on this machine

   - flags: `--search <search>`
### `nuvira mcp install`

Install a catalog capability, choosing the best variant this machine can actually run

   - flags: `--command <command>, --env <env>, --force, --no-verify, --runtime <runtime>, --variant <variant>`
### `nuvira mcp add`

Add a server that is NOT in the catalog — any stdio command or remote URL, like a config file

   - flags: `--arg <arg>, --command <command>, --env <env>, --force, --header <header>, --json <json>, --no-verify, --transport <transport>, --url <url>`
### `nuvira mcp settings`

Show the resolved mcp.* configuration (caps, auto-connect, subagent inheritance)

### `nuvira mcp authorize`

Authorize an OAuth MCP server (opens the consent page, captures the loopback redirect, stores the token)

   - flags: `--no-browser, --redirect-uri <redirect_uri>`
### `nuvira mcp uninstall`

Remove an installed MCP server config

### `nuvira mcp serve`

Expose the agent's H1 tools as an MCP server over stdio (MCP clients / IDEs / other agents can connect)

   - flags: `--memory, --with <with>`
### `nuvira ci`

Headless CI/CD mode — structured JSON output and exit codes for pipelines

### `nuvira ci execute`

Execute a goal and emit JSON result (exit 0 = success, 1 = failure)

   - flags: `--context-limit <context_limit>, --context-prune <context_prune>, --github-annotations, --memory, --model <model>, --planner-model <planner_model>, --provider <provider>, --reviewer-model <reviewer_model>, --sandbox, --timeout <timeout>, --writer-model <writer_model>`
### `nuvira ci check`

Run a gate check (exit 0 = pass, 1 = fail) — minimal output, ideal for workflow gates

   - flags: `--model <model>, --provider <provider>, --verbose`
### `nuvira ci review`

Review one or more files and emit JSON findings

   - flags: `--context <context>, --format <format>, --model <model>, --provider <provider>`
### `nuvira publish`

Autonomous publish workflow — version, build, publish to npm & GitHub

   - flags: `--dry-run, --force, --fresh, --from <from>, --major, --minor, --model <model>, --no-preflight, --patch, --provider <provider>, --skip-tests, --verbose`
### `nuvira credentials`

Store GitHub/npm release credentials so the agent can release without re-entering them

### `nuvira credentials status`

Show which release credentials are available, and where each came from

### `nuvira credentials set`

Store a credential in the nuvira credential store

   - flags: `--stdin, --value <value>`
### `nuvira credentials forget`

Delete a stored credential

### `nuvira credentials verify`

Check the stored GitHub and npm tokens against the live services

### `nuvira bedrock`

AWS Bedrock setup and management (dedicated onboarding for Bedrock)

### `nuvira bedrock setup`

Interactive wizard to configure AWS Bedrock (credentials, region, model access)

### `nuvira bedrock status`

Show current Bedrock configuration and connectivity status

### `nuvira bedrock test`

Probe Bedrock models and test inference

   - flags: `--region <region>`
### `nuvira phase`

Phase-wise project scope execution — multi-goal pipelines

### `nuvira phase create`

Create a new phase scope with ordered goals

   - flags: `--output <output>`
### `nuvira phase execute`

Execute a phase scope from start to finish

   - flags: `--dry-run, --model <model>, --non-interactive, --provider <provider>, --skip-tests, --verbose`
### `nuvira phase resume`

Resume a saved phase scope from where it left off

   - flags: `--model <model>, --provider <provider>, --skip-tests, --verbose`
### `nuvira phase status`

Show progress of a phase scope

### `nuvira phase delete`

Delete a saved phase scope

### `nuvira phase list`

List all saved phase scopes

### `nuvira retrieval`

Vector retrieval — token-efficient context via local embeddings

   - flags: `--verbose`
### `nuvira retrieval stats`

Show token-savings transparency (how many tokens retrieval saved)

### `nuvira retrieval index`

Index a repo/file into the retrieval store (chunks embedded locally)

### `nuvira retrieval query`

Semantic search over the indexed repo (top-k chunks)

### `nuvira retrieval clear`

Clear the retrieval index and token-savings stats

### `nuvira knowledge`

Knowledge base — answer questions from your own tagged documents (vector retrieval)

   - flags: `--verbose`
### `nuvira knowledge add`

Ingest files or folders under a tag (extracted, chunked and embedded once)

### `nuvira knowledge query`

Retrieve the most relevant passages for a question, scoped to a tag

   - flags: `--top-k <top_k>`
### `nuvira knowledge toc`

List a tag's documents and the headings in each

### `nuvira knowledge read`

Print a document, or one named section, VERBATIM (not a summary)

   - flags: `--section <section>`
### `nuvira knowledge remove`

Remove ONE document from a tag (its chunks, stored text and manifest row)

### `nuvira knowledge sync`

Bring a tag up to date with its folders — hash-gated, prunes files that vanished

### `nuvira knowledge list`

List knowledge tags with document and chunk counts

### `nuvira knowledge stats`

Show details for one knowledge tag

### `nuvira knowledge forget`

Remove a tag's vectors and manifest entry

### `nuvira hooks`

Declarative lifecycle hooks — list/add/remove the rules that deny, notify or secret-scan tool calls (the same hooks.json the dashboard Hooks page edits; a hook is data, never code)

   - flags: `--verbose`
### `nuvira hooks list`

List built-in and user hooks with their seam, action and state

### `nuvira hooks add`

Declare a new hook (it is enabled unless --disabled is given)

   - flags: `--action <action>, --arg <arg>, --cwd <cwd>, --deny-on-hit, --disabled, --event <event>, --id <id>, --label <label>, --message <message>, --reason <reason>, --surface <surface>, --tool <tool>`
### `nuvira hooks remove`

Remove a user hook (a built-in cannot be deleted — disable it instead)

### `nuvira hooks enable`

Turn a hook on (works on a built-in too)

### `nuvira hooks disable`

Turn a hook off

### `nuvira trace`

Inspect and replay per-step reasoning traces (every LLM call in a pipeline)

### `nuvira trace list`

Show recent traces

   - flags: `--limit <limit>`
### `nuvira trace show`

Show a single trace (goal, timing, step summary)

### `nuvira trace replay`

Step-by-step replay of a trace — every LLM call with prompt digest, model, tokens, latency, and routing

   - flags: `--full`
### `nuvira trace degraded`

List provider × model pairs that served steps without agentic capability (derived, read-only, from the traces)

   - flags: `--limit <limit>`
### `nuvira trace clear`

Delete all stored traces

### `nuvira rate`

Rate the last turn (good|bad) — records the one label a quality signal can be fit to (also on the dashboard Trace tab)

   - flags: `--explain <explain>, --export [export], --format <format>, --import <import>, --list, --merge <merge>, --replace, --stats, --trace <trace>`
### `nuvira decisions`

The must-ask decisions recorded for this project — list, search, and revise them (written by ask_user)

   - flags: `--dir <dir>, --for <for>, --json, --limit <limit>`
### `nuvira decisions show`

   - flags: `--json`
### `nuvira decisions revise`

   - flags: `--answer <answer>, --note <note>`
### `nuvira continuity`

Session continuity — what is stored, and how to forget it

### `nuvira continuity list`

Show the continuity switches, stored sessions, and the semantic recall index

### `nuvira continuity clear`

Forget stored continuity data (no flags = both sessions and recall)

   - flags: `--recall, --sessions`
### `nuvira resume`

Continue a turn that crashed or ran out of budget — same ask, from its checkpoint

### `nuvira resume list`

Show every unfinished (open) turn, newest first

   - flags: `--cwd <cwd>`
### `nuvira resume run`

Continue an unfinished turn (default: the newest open turn in this directory)

   - flags: `--all, --cwd <cwd>, --deadline <deadline>, --detach, --until-done`
### `nuvira steer`

Guide a run that is already in progress. The main task stays locked; guidance is triaged and applied at the next safe point.

   - flags: `--approve <approve>, --as <as>, --close <close>, --cwd <cwd>, --defer <defer>, --discuss <discuss>, --interpret <interpret>, --json, --list, --new-task <new_task>, --note <note>, --pause, --proof <proof>, --question <question>, --reject <reject>, --resume, --status, --stop, --text <text>, --withdraw <withdraw>`
### `nuvira tcc`

Terminal Control Center — accessible numbered frames over the project: plan, sessions, runs, reviews, delegated actions

   - flags: `--json, --page <page>, --print, --project <project>, --rich`
### `nuvira workbench`

Open the persistent terminal workbench (chat, execute, projects, reviews, quality…)

   - flags: `--accessible, --export-evidence <export_evidence>, --json, --out <out>, --page <page>, --print, --project <project>, --run <run>, --session <session>`
### `nuvira website`

Open the Agent-Nuvira website — capabilities, commands, docs, setup

   - flags: `--url`
### `nuvira wrap`

Drive an external coding agent (Claude Code or a custom command) and seal what it actually did into digest-verifiable evidence

   - flags: `--allow-mcp <allow_mcp>, --allow-write <allow_write>, --bin <bin>, --cmd <cmd>, --cwd <cwd>, --dry-run, --egress <egress>, --gate, --gate-transport <gate_transport>, --ignore-grants, --max-turns <max_turns>, --model <model>, --out <out>, --permission-mode <permission_mode>, --policy <policy>, --quiet, --sign-key <sign_key>, --signer <signer>, --task <task>, --timeout <timeout>`
### `nuvira wrap grant`

Record an expiring write grant for --gate (refuses system and credential paths)

   - flags: `--json, --ttl <ttl>`
### `nuvira wrap grants`

List unexpired write grants

   - flags: `--json`
### `nuvira wrap revoke-grant`

Remove a recorded write grant

### `nuvira wrap verify`

Verify a sealed wrap evidence file: digest, transcript hash, and signature against anchors

   - flags: `--anchors <anchors>, --json, --require-signature`
---

*598 commands (incl. subcommands) · generated from the live CLI — this file is the drift-guarded surface.*
