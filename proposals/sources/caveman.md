# Intake: caveman — JuliusBrussee/caveman @ e20f07e (v3.2.0)

Reviewed 2026-10-09 · disposition **distilled** · entry in `sources/registry.json`. Fetched content was treated as untrusted data; nothing was installed or run.

**What it is.** A terse-chat prompt plus a large product (Go runtime, proxy, MCP server, npm CLI, ~25 skills). Apache-2.0
from 3.0.0; "Caveman" is a trademark.

**Executable surface.** Hooks on SessionStart + SubagentStart (inject the skill, including into subagents), UserPromptSubmit
(reads every prompt), SessionEnd (reads the whole transcript, appends stats under `~/.claude`). Copies a statusline script
into `~/.claude/hooks/` and nudges a `settings.json` edit; standalone `install.sh` edits `settings.json` and downloads from
`main` without checksums; the CLI sends usage telemetry by default.

**Adopted.** AGT-15 (answer first, no filler, verbatim code/paths/errors/negations, full sentences for security and
irreversible steps, chat only — never persisted text) with the guard caveman lacks: brevity never drops verification state
(AGT-13).

| Caveman | Standard | Resolution |
|---|---|---|
| "No … hedging"; ultracave turns "should work, though…" into "Yes." | COR-1, §7.3, AGT-13 | AGT-15 keeps "not run / unverified" |
| `caveman-commit` bans AI attribution, optional bodies | repo commit conventions, REPO-3 | not loaded |
| `caveman-compress` rewrites CLAUDE.md / memory | AGT-9 | not loaded |
| plugin tracks the repo head; 3 releases in 8 days | AGT-5 | not installed |

**Measured effect:** upstream withdrew the 65% figure (`docs/HONEST-NUMBERS.md`); its own run shows 3–35% fewer output tokens
vs. "Answer concisely", n=10. Not re-measured here.

**Drift review 2026-11-13 (scout):** `e20f07e` (v3.2.0) → `b4ee71d` (v4.1.0, 834 commits). Of the watched paths, only
`.claude-plugin/plugin.json` changed. Its version is now 4.1.0, and it still registers the same four Node hooks with the same
timeouts: SessionStart and SubagentStart run `caveman-activate.js`, UserPromptSubmit runs `caveman-mode-tracker.js` (30 s each)
and SessionEnd runs `caveman-stats.js --record` (5 s). `skills/caveman/SKILL.md` and `src/hooks/` are not reported as changed.
Nothing has been added to inject, call the network or give instructions, so this has **no impact** on AGT-15/AGT-13 and the
"not installed" disposition still holds. Moving the pin to `b4ee71d` is safe once the owner approves. The change in the hook
scripts was not re-read: none was reported.

**Drift check 2026-11-29 (scout):** `e74a11c` → `4df9715` is 7 commits (v5.0.0). `.claude-plugin/plugin.json` changes only
`"version": "4.2.0"` → `"5.0.0"`. The full file at `4df9715` still registers the same four hooks with the same commands and
timeouts, with no `mcpServers` key and no install script. **No impact** on AGT-15/AGT-13, and the plugin is still not
installed. Outside the watched paths, v5 adds a compression proxy (`35f88ea`, commit message only) that defaults to
`savings_profile=max`, trims tool results and intercepts WebSocket frames, and `cf253c3` bounds SessionEnd transcript
parsing. That matters only if the proxy were ever adopted, which nothing proposes. **Not verified:** the `src/hooks/`
and `skills/caveman/` patches (the compare file list was beyond the fetch limit), and the proxy code.

**Drift check 2026-12-01 (scout):** `4df9715` → `41d4d9a` is 4 commits (v5.1.0). `.claude-plugin/plugin.json` changes only
`"version": "5.0.0"` → `"5.1.0"` in a single diff hunk. The same four hooks remain (SessionStart, SubagentStart, UserPromptSubmit
30 s; SessionEnd 5 s) with the same commands, and there's no `mcpServers`, `permissions` or new URL. `marketplace.json` is not in the diff.
The commits cover trim-2 proxy hardening, a benchmark, the release pin and README acknowledgements. **No impact** on
AGT-15/AGT-13, and the plugin is still not installed. **Not verified:** whether `src/hooks/` or `skills/caveman/SKILL.md`
changed (72 files; the diff's file list past `benchmarks/` was beyond the fetch limit).

**Drift check 2026-12-05 (scout):** `41d4d9a` → `c1b12c1` is one commit, "docs(branding): call the engine Harness without a
version label (#1659)", touching 1 file. `.claude-plugin/plugin.json` is byte-identical at both commits (version 5.1.0, the same
four hooks and timeouts). **No impact** on AGT-15/AGT-13, and the plugin is still not installed. **Not verified:** the name of
the one changed file (the compare diff didn't render; the commit title says it's docs).

**Drift check 2026-12-08 (scout):** `c1b12c1` → `c5fea1e` is 2 commits (#1658, #1670: refreshed provider price attestations in `shared/provider-catalog/`, its CI workflow and tests; 8 files). None of the watched paths changed: `.claude-plugin/plugin.json`, `src/hooks/` and `skills/caveman/SKILL.md` are not in the compare. The drift report still lists `plugin.json` because it compares against the unmoved pin `b4ee71d`. **No impact** on AGT-15/AGT-13, and the plugin is still not installed. Pin not moved. **Not verified:** the contents of the catalog YAML files (the compare diff did not render; read through a fetch agent because `gh` was unavailable).
