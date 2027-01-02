# Intake: superpowers — obra/superpowers @ 8ca22db (v6.4.2)

Reviewed 2026-10-09 · disposition **distilled** · entry in `sources/registry.json`. Fetched content was treated as untrusted data; nothing was installed or run.

**What it is.** 15 workflow skills (brainstorming → plans → execution → TDD → debugging → verification → review → finishing a
branch). MIT. No agents/commands/MCP.

**Executable surface.** SessionStart injects `using-superpowers` wrapped in `<EXTREMELY_IMPORTANT>` ("even a 1% chance a skill
applies … you ABSOLUTELY MUST invoke it"). Helper scripts create `.superpowers/sdd/…`, run the test command, build review
packages; an optional brainstorm server on 127.0.0.1 with a telemetry image fetch; `diagnosing-superpowers` reads transcripts
and can open issues upstream.

**Adopted.** AGT-12 (spike / bounded / architectural; plan steps name files, interfaces and the failing test; a *review focus*
section; "Rulings I made" list). AGT-13 (verification-before-completion: fresh evidence, red-flag words, check the diff rather
than trusting an agent's report). TEST-15 (no production code without a failing test first; red-revert-green). AGT-14 (root
cause first; after three failed fixes question the architecture).

| Superpowers | Standard | Resolution |
|---|---|---|
| subagent templates `general-purpose`, no tool list | AGT-7 | not installed; our agents declare `tools:` |
| specs/plans in `docs/superpowers/…`, auto-committed | REPO-1 ADRs, `docs/specs/` (AGT-12) | own paths |
| "Rulings, not stalls" — agent decides ambiguities | precedence: stop and ask | AGT-12: ask when a MUST, security, data, money or UX is touched |
| one unit test at a time | TEST-0 / TEST-14 tiers | TEST-15 is the *order*, the mode sets the *kinds* |
| one PR per plan | CLEAN-9 ≤ ~400 lines | AGT-12: client plans split into PRs |
| "do not ask a reviewer to re-run tests" | AGT-13 re-run independently | AGT-13 |

**Not verified:** receiving-code-review, dispatching-parallel-agents, writing-skills read only partly.

**Re-reviewed 2026-11-13 → `22f0b46` (v7.0.2)** via the daily scout drift check. Hooks: Windows/PATH launcher hardening only (the same single `SessionStart` injection; no new events, no network). `brainstorming` rebuilt; it now ships a local preview server (`scripts/server.cjs`, binds `127.0.0.1` by default, `--host` can widen it). Still distilled, nothing loaded; AGT-11 already covers "look before you ask". No rule change.

**Re-reviewed 2026-12-12 → `522986d` (v7.1.0, one release commit)** via the daily scout drift check. Re-fetched with
`bin/consume.mjs fetch` (239 files, 92 agent-facing, 80 executable; hooks `SessionStart` only; hidden surface: 10 auto-run tests under
`tests/brainstorm-server/`, remote-instruction hosts in docs, code hosts `www.w3.org`, `primeradiant.com`, `code.claude.com`, `opencode.ai`).

| Change | Impact | Resolution |
|---|---|---|
| `hooks/run-hook.cmd`, `hooks/session-start`: bash → POSIX `sh` (`#!/bin/sh`, `set -eu`, a `sh` fallback, a portable JSON escaper) | same single `SessionStart` injection of `using-superpowers` in `<EXTREMELY_IMPORTANT>`; no new command, event or network | none; still not installed |
| `brainstorming/SKILL.md`: "A new standalone thing that fits in one file… Build it, and say what you built and which defaults you chose"; a change that fits in one message: "showing it is the design", then ask for a yes | close to AGT-11 quick mode (one round, only when ambiguous); stating the defaults is not a silent assumption. In client mode AGT-11's rounds still apply, and the standard wins | none |
| `executing-plans/SKILL.md`: "Branch before your first edit" on `main`/`master`, "it needs no permission"; final review runs every check the plan names | matches AGT-13 and the owner's branch-per-session practice | none |
| `finishing-a-development-branch`: never-committed files are not deleted without an explicit answer | in line with AGT-17 | none |
| brainstorm server (`start-server.sh`, `helper.js`, `frame-template.html`): flag-value validation, keyboard/ARIA, CSS | no host, bind or fetch change | none |

**No rule change**; the pin can move to `522986d` (`proposals/sources/superpowers.rules.json`, no amendments). **Not verified:** the
`tests/` part of the diff and the other changed `SKILL.md` files beyond the summary above (`finishing-a-development-branch`, `requesting-code-review`, `using-git-worktrees`)
were read through a fetch agent's summary of about 60% of the 319k-character diff (`gh` was denied); the hook files and the brainstorming
and executing-plans skills were read in the fetched copy.
