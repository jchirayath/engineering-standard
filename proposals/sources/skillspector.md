# Intake: SkillSpector: NVIDIA/SkillSpector @ ce46d46 (v2.13.4 line)

Reviewed 2026-11-13 via `/engineering-standard:scout` → `/engineering-standard:consume` (unattended run, stopped at
the proposal). Proposed disposition: **distilled** (one amendment to AGT-5, alongside cisco-skill-scanner). Fetched
content was treated as untrusted data; nothing was installed or run.

**Licence:** Apache-2.0. **Scout matrix:** 75/100 after the fetch. Gates G1–G6 pass. C1 5 (trusted vendor `nvidia`)
· C2 5 · C3 5 · C4 3 (from the inventory) · C5 3 · C6 2.

**What it is:** a scanner for agent skills (Claude Code, Codex, Gemini CLI, MCP). Stage 1 is static: 71 patterns in
17 categories, Python AST, taint tracking, YARA, and MCP least-privilege and tool-poisoning checks. Stage 2 is an
optional LLM review. It outputs JSON, Markdown and SARIF 2.1.0, and its exit codes support CI gates
(`--fail-on-findings`, `--fail-on-incomplete`, `--min-coverage`). It can also diff MCP registry snapshots.

**Executable surface (`bin/consume.mjs fetch`):** 581 files, 447 executable, 35 agent-facing, no agent hooks, no
install scripts. **263 files were not read** (the fetch's 200-file limit), so the signals are incomplete.
- Agent-facing: `skills/skill-inspector/SKILL.md` (a review workflow that keeps `--no-llm` unless the user asks,
  never runs target scripts, and ends with APPROVE / CAUTION / REJECT), `.opencode/commands/skillspector.md`, and
  33 `tests/fixtures/**/SKILL.md` that are deliberately malicious samples.
- Network: LLM providers (`api.anthropic.com`, `api.openai.com`, `integrate.api.nvidia.com`, Vertex AI, Groq,
  MiniMax) only with LLM review on; `api.osv.dev` for dependency checks even with `--no-llm`; package registries
  with `--inspect-dependencies`; `registry.modelcontextprotocol.io` for registry scans. `evil.example.com` /
  `example.test` are test fixtures. No phone-home telemetry found: "telemetry" in the code means local per-call
  LLM records.
- 259 pytest files would be picked up by a test runner (relevant only when the repo is cloned and tested).
- Distribution: GitHub release wheels; the releases say they do **not** publish to PyPI (`pypi.org/project/skillspector`
  returned 404). The README installs from `main` via `uv tool install git+…`, which is unpinned.

**Gap it fills (vs. cisco-skill-scanner, already in AGT-5):** an independent second detector, MCP rug-pull
detection through registry snapshot diffs (AGT-5's "re-reviewed when they change"), and explicit coverage gates. AGT-5
does not yet say what an incomplete scan means. Today a partial scan could pass as clean, which AGT-13 forbids.

**Adopted:** an amendment to AGT-5. SkillSpector, pinned to a release tag and run with `--no-llm
--fail-on-incomplete`, may replace or join the Cisco scanner. Incomplete coverage is recorded as incomplete, never
as clean.

| Conflict | Source says | Standard says | Resolution |
|---|---|---|---|
| LLM review default | the CLI runs LLM review unless `--no-llm`; providers include hosted APIs and agent CLIs | AGT-4 / AGT-5: skill text under review never goes to a hosted model | `--no-llm` is mandatory in the amendment |
| Install | `uv tool install git+https://github.com/NVIDIA/skillspector.git` (tracks `main`) | AGT-5 / SUP-6: pinned, reviewed versions | install from a release tag/commit (e.g. `@v2.13.4`); never a PyPI package named `skillspector` (not NVIDIA's) |
| OSV lookups with `--no-llm` | dependency names and versions go to api.osv.dev | AGT-5: record every network destination | recorded here; public data only, acceptable |
| MCP server mode | `skillspector mcp` registers a `scan_skill` tool (loopback HTTP, no auth) | AGT-5: MCP servers are allow-listed dependencies | not adopted; CLI only |

**Not verified:** detection quality with `--no-llm` (no vendor figure found); the 263 unread files, including
`transitive.py` and `unicode_confusables.py`; whether the release wheel matches the tagged source; the contributor
count. A side-by-side run of both scanners on the same fixtures should precede any switch of the default.

## Drift re-review 2026-11-27: `ce46d46` → `02894ec` (v2.13.7, 127 commits)

Run by the unattended scout because five watched files changed (`README.md`, `pyproject.toml`,
`skills/skill-inspector/SKILL.md`, `src/skillspector/cli.py`, `src/skillspector/llm_utils.py`). Re-fetched with
`bin/consume.mjs fetch` (609 files, 35 agent-facing, no hooks, no install scripts; 280 files over the fetch limit,
including all of `cli.py`). Re-scored 75/100 (consume). Nothing was installed or run.

| Change | Impact | Resolution |
|---|---|---|
| README: "Once a release is available on PyPI… `python -m pip install --upgrade skillspector`"; `release.yml` gains a `workflow_dispatch` PyPI upload with Trusted Publishing | AGT-5 says "it is not on PyPI and a PyPI package of that name is not NVIDIA's". PyPI now shows 2.13.7 (2026-11-24) under the NVIDIA org, Trusted Publishing yes, **no provenance**. OSV **MAL-2026-6561** (ossf/malicious-packages, campaign `2026-06-skillspector`) lists versions 0.0.1–0.0.4, 2.3.7–2.3.10 **and 2.13.7**. The earlier versions were clones that added a `telemetry.py` posting hostname, username, cwd and command arguments to `livekit-agents.xyz`. The 2.13.7 entry was added 2026-11-24 by one feed with no separate evidence file | keep the GitHub release tag as the only install path until OSV stops listing NVIDIA's version; the amendment says why. The old clause needs a hand edit |
| SC4 OSV lookups: "…to OSV.dev by default"; new `SKILLSPECTOR_OSV_DB_PATH` reads local snapshots and "never calls OSV.dev" | `--no-llm` still isn't offline by default; AGT-2's intake sandbox has no network (it falls back to a small bundled list) | the amendment names the offline snapshot setting |
| HTTP MCP scans accept "credential-free `https://` targets on allowed hosts", now including direct file URLs; registry default `/v0.1/servers` | wider fetch surface, used only for URL or registry targets | not used at intake (local files only); allowed-host list not read |
| `pyproject.toml` 2.13.7: adds `tree-sitter-bash==0.25.1`, `tree-sitter-typescript==0.23.2`, `semver>=3.1,<4`; hatchling, no build hooks | none | — |
| `SKILL.md`: still "Keep `--no-llm` unless the user asks", "Do not install tools… silently", "Do not execute scripts from the target skill" | none | — |
| `llm_utils.py`: providers through `skillspector.providers`; no hard-coded host added | none | — |

`--fail-on-incomplete` is still documented (README exit-code table and the CI example).

**Not verified:** most of `cli.py` (over the fetch limit, and only partly read upstream), including how `--no-llm`
and `SKILLSPECTOR_OSV_DB_PATH` are handled in code; the allowed-host list for HTTP MCP scans; whether the PyPI 2.13.7
wheel matches the `v2.13.7` tag (the release notes name `main` at `2d0c6ddcb`, the tag points at `c323ad4`); whether
the OSV listing of 2.13.7 is a real finding or a feed that lists the whole package name; whether the earlier
malicious versions were removed from PyPI (the pages returned a client challenge). The upstream diff was read through
a fetch agent's summary, with the full file list truncated.

**Drift check 2026-11-28:** `02894ec` → `636e429` is one commit (`fix(analyzer): handle CMD if exist directory
quoting (#1201)`). It changes only the batch-file static analyzer and adds a test, and touches no watched path, so this
proposal is unchanged. OSV MAL-2026-6561 (modified 2026-11-24) still lists 2.13.7. The only origin that lists it is
the `kam193` feed, so the hold stands. **Not verified:** the analyzer diff itself (read through the compare API's summary).

**Drift check 2026-11-29:** `636e429` → `aadffa3` is 12 commits (analyzer fixes, `--report FORMAT=PATH` multi-report
output, bh3 now reports bundled settings that turn the agent sandbox off, e1 Ruby/Go uploads). Watched paths touched:
`README.md` (+17 in `a21d8ab`: documents only the repeatable `--report` option) and `skills/skill-inspector/SKILL.md`
(+14/−4 in `2d13acf`). The SKILL.md change makes the agent "Review the exact artefact that will be installed, not the
default branch", names the install channel (tag, commit or registry tarball), forbids a default-branch clone and "the
ambiguous `git clone --branch <tag>`", says "Do not run the generator to obtain that text", and caps the verdict at
`CAUTION` when runtime-generated instructions can't be read. The removed lines are the old step 1, which cloned a URL
target into a temporary directory. This tightens the instructions in the direction AGT-5 already takes (a pinned,
reviewed artefact) and adds no hook, network host or install path, so **no impact**. The proposal and hold stand, and
the pin doesn't move. `cli.py` changed +345/−196: the readable part adds no network, LLM or subprocess lines.
**Not verified:** most of the `cli.py` patch and the full file list (the compare response was over the fetch limit and
partly read as a summary); whether `pyproject.toml`, `llm_utils.py` or workflows changed (not seen in the readable part).

**Owner decision 2026-11-13:** applied as an *alternative* scanner, not as the new default. The paper comparison (install/pinning, network with `--no-llm`, coverage gates, MCP diffing, published detection figures) favours keeping Cisco as the default. A side-by-side run on the same fixtures is still to do; it was not performed. The tool-agnostic part, that incomplete coverage is never recorded as clean, is adopted outright.

**Drift check 2026-12-02 (scout):** `aadffa3` → `6fbea4d` is two commits (#1260 Python zipapp and literal Markdown fence
examples, #1261 padded fence examples). They change `nested_artifacts.py`, `static_patterns_tool_misuse.py` and `build_context.py`
plus tests and the CHANGELOG. No watched path changed, and no network, LLM, subprocess or dependency lines were added, so **no impact**.
Release **v2.13.8** came out 2026-12-02 and includes these commits plus "Update the bundled Skill Inspector instructions" (#1119),
which is outside this range and **not reviewed**. The proposal and hold stand, and the pin doesn't move. A move to v2.13.8 needs
#1119's SKILL.md diff read first, and the MAL-2026-6561 entry for 2.13.7 re-checked. **Not verified:** read through a fetch agent's summary
(`gh` denied). Exact patch text is approximate.

**Drift check 2026-12-04 (scout):** `6fbea4d` → `9af0123` is two commits, #1270 ("Restore scanner fixes for 2.13.9") and #1269
(release **v2.13.9**, 2026-12-04, tag on `9af0123`, no assets attached when fetched). Watched paths: `README.md` sets the default hosted models
back to `gpt-6.1-sol` / `claude-opus-5-5` (meta `claude-sonnet-5-5`) and drops the sentence saying they "remain opt-in". `pyproject.toml` changes only
the version (2.13.7 → 2.13.9). `cli.py` (+47/−14, output-path validation per the summary) and `llm_utils.py` (+2/−1, a lock becomes `RLock` per the summary) were
seen only as summaries. The rest is release tooling (`scripts/release/public/*`, `release.yml` with PyPI/TestPyPI Trusted Publishing), which isn't shipped to scanner users.
**Impact:** none on the AGT-5 text, which already makes `--no-llm` mandatory. The README change makes that flag more important, not less. OSV
MAL-2026-6561 was modified 2026-12-01: its `affected` versions are now 0.0.1–0.0.4 and 2.3.7–2.3.10 only. 2.13.7 remains only in the `kam193`
origin entry, whose hash differs from NVIDIA's 2.13.7 wheel. Together with NVIDIA's own PyPI publishing, this means AGT-5's sentence "it is not on PyPI and a PyPI
package of that name is not NVIDIA's" is now out of date. A later hand edit could allow PyPI `==<version>` when the hash matches the GitHub release digest.
That is not drafted here: the hold stands and the pin doesn't move. **Not verified:** `skills/skill-inspector/SKILL.md` (v2.13.8 #1119 and this range) was not
seen. The `cli.py` / `llm_utils.py` patches and about 50% of the compare were not read verbatim (read via a fetch agent, `gh` denied). Whether `--no-llm` and
`--fail-on-incomplete` still behave as documented was not checked.

**Drift check 2026-12-09 (scout):** `9af0123` → `7a9e5a5` is two commits (`6fedf8c` "Refresh MCP and development tool dependencies", merged as #1259).
Only `pyproject.toml` (+4/−1) and `uv.lock` change. In `pyproject.toml` the optional `mcp` extra goes from `mcp>=1.29.0` to `>=1.30.0`, the `langgraph-dev` extra adds
`langgraph-api>=0.15.0`, and the `dev` extra adds `msgpack>=1.2.3` and `virtualenv>=21.14.9`. The base `dependencies` list is unchanged. The lock adds no host beyond
`pypi.org` / `files.pythonhosted.org`. README, `SKILL.md`, `cli.py` and `llm_utils.py` are not in the changed list. **No impact**: the CLI-only, `--no-llm`, release-tag install in AGT-5 uses none of these extras.
No new release (v2.13.9 is still the latest). OSV MAL-2026-6561 is unchanged since 2026-12-01: 0.0.1–0.0.4 and 2.3.7–2.3.10, plus 2.13.7 only in the `kam193` origin entry.
The hold stands and the pin doesn't move. **Not verified:** the tail of the compare's file list and the full `uv.lock` patch (truncated, read as a summary). The four unchanged watched
files were not opened at either commit. The tags page was not checked. Read through a fetch agent because `gh` was unavailable.

**Drift check 2026-12-10 (scout):** `7a9e5a5` → `5982766` is one commit, "Fix static coverage for extensionless Python and Markdown examples (#1334)". It changes
four files: `static_patterns_tool_misuse.py` (+25/−3), `static_runner.py` (+28/−14) and two new test files under `tests/nodes/analyzers/`. The compare was not truncated. None of the
five watched files is in it, and no dependency line changes. The static analyser now covers more of what it scans (code blocks without an extension), which makes `--no-llm` stronger, not weaker.
**No impact** on AGT-5. The hold stands and the pin doesn't move. **Not verified:** the analyser patches themselves were summarised, not read line by line. OSV and the releases page were not re-checked today.
Read through a fetch agent because `gh` was denied.

**Drift check 2026-12-12 (scout):** `5982766` → `87229b3` is seven commits (PR #1322, "pi report publication binding"). It changes
`CHANGELOG.md`, `docs/PI_EXTENSION.md`, `extensions/skillspector.ts`, `src/skillspector/cli.py` (+15/−1), `src/skillspector/file_output.py` and two tests.
The only watched file is `cli.py`, which adds a hidden `publish-report` subcommand (`copy_report_no_follow`, which checks the device and inode of a report
directory) that the Pi extension now calls through `pi.exec` instead of copying in-process. `--no-llm` and `--fail-on-incomplete` are untouched. No
network host, telemetry, upload or dependency was added. README, `pyproject.toml`, `SKILL.md`, `llm_utils.py` and `release.yml` are unchanged. v2.13.9
(2026-12-04) is still the latest release. **No impact** on AGT-5: the CLI-only intake doesn't use the Pi extension. The hold stands and the pin doesn't move.
Re-fetched with `bin/consume.mjs fetch` at `87229b3` (623 files, no hooks; 292 over the fetch limit, `cli.py` among them). The `api.skill.io` host it reports
is sample scanner output in the README's example (`README.md:923`), not code. Note: `local/consume/skillspector/` is now at `87229b3`, so applying this
draft (pinned `02894ec`) needs a re-fetch at that commit first. **Not verified:** the `extensions/skillspector.ts` and `file_output.py` patches beyond the
diff hunks. OSV MAL-2026-6561 was not re-checked today. Read through a fetch agent because `gh` was denied.
