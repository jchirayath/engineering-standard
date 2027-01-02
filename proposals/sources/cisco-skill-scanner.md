# Intake: skill-scanner: cisco-ai-defense/skill-scanner @ f782465 (2.3.2)

Reviewed 2026-11-13 via `/engineering-standard:scout` → `/engineering-standard:consume`. Proposed disposition:
**distilled** (an amendment to AGT-5; the tool is used as a pinned intake scanner). Fetched content was treated as
untrusted data; nothing was installed or run.

**Licence:** Apache-2.0. GitHub reports NOASSERTION because `LICENSE` is the standard short Apache-2.0 notice
(© Cisco Systems) rather than the full text. `scout.mjs` recognised the notice; the ledger records `licenceSource`.

**Scout matrix:** 74/100. Gates G1–G6 pass. C1 3 (unverified org) · C2 5 (52 contributors, release 2026-10-26) ·
C3 4.3 · C4 3 (from the inventory) · C5 4 · C6 3.

**What it is:** a scanner for agent skills. It combines YAML/YARA-X signatures, Python AST and dataflow analysis,
and a CEL decision layer, with an optional LLM judge. It outputs SARIF and ships a reusable GitHub Actions workflow
and a git pre-commit hook.

**Executable surface (`bin/consume.mjs fetch`):** 803 files: 502 executable, and 68 agent-facing files that are the
repo's own Cursor/Windsurf `codeguard` rules (they apply to its contributors, not to users). Its "hooks" are a git
pre-commit integration (`skill_scanner/hooks/pre_commit.py`), not agent hooks. There is no `postinstall`. The real
network destinations (`api.openai.com`, `us.api.inspect.aidefense.security.cisco.com`, `huggingface.co`) occur only
in `evals/` and `scripts/` and in the optional LLM and cloud analyzers. The other hosts are test fixtures. The
README says "every recommended setup runs the LLM judge" and that rules alone catch about 8% of its benchmark (the
vendor's figure, not verified). A local-model mode keeps all data on the machine.

**Gap it fills:** AGT-5 intake today relies on `bin/consume.mjs fetch`, which uses pattern heuristics (hooks,
`!cmd`, symlinks, install scripts, hosts). It has no signature or dataflow scan of bundled scripts and no SARIF
record for later comparison.

**Adopted:** an amendment to AGT-5. Intake also runs a pinned static skill scanner, with the LLM judge off or on a
local model only, and keeps its SARIF output with the intake review.

| Conflict | Source says | Standard says | Resolution |
|---|---|---|---|
| LLM judge egress | recommended setups use `--use-llm` with a cloud provider | AGT-4 / AGT-9: untrusted skill text never goes to a third-party service from an agent session | Static rules or a local model only; never a hosted provider or the Cisco cloud analyzer |
| Install | `pip install cisco-ai-skill-scanner` (latest) | SUP-1 / NPM-1: exact version | `pipx install cisco-ai-skill-scanner==2.3.2`, run outside the agent's sandbox-exempt list |

**Not verified:** detection quality without the LLM judge; whether the PyPI package matches the tagged source
(check for provenance at install); the content of the CEL telemetry (documented as local).

**Drift check 2026-12-01 (scout):** `f782465` → `2ada7e9` is 6 commits after the 2.3.2 tag, with no new release.
Watched paths: `README.md` changes only version pins (`@2.3.1` → `@2.3.2` in the workflow, pre-commit `rev` and
`scanner_version`). `pyproject.toml` tightens dependency ranges: `litellm>=1.100.4` excludes releases affected by
CVE-2026-114612 and `pyasn1>=0.6.5`, and the lockfile now brings in `boto3` through litellm. `skill_scanner/hooks/pre_commit.py`
(git pre-commit, not an agent hook) now loads the policy outside the per-skill `try`. A broken or invalid policy
exits `2` (`EXIT_CONFIGURATION_ERROR`) instead of warning and passing, so this is **stricter**. Per-skill scan errors are
still only warned about and skipped. No new network call, LLM call, execution or default was added. AGT-5 pins the PyPI release
`cisco-ai-skill-scanner==2.3.2` and doesn't cite the pre-commit hook, so this has **no impact**, and the pin stays until the next release
is reviewed. Outside the watched paths, the LLM alignment analyzer's default model moves to a newer Gemini model. That is
irrelevant while AGT-5 keeps the LLM judge off or local. **Not verified:** the `uv.lock` tail (summarised only),
`build_analyzers`, and the PyPI artefact's hashes.

**Drift check 2026-12-02 (scout):** `2ada7e9` → `0162ca4` is one commit (`ci: run CodeQL on fork pull requests (#312)`).
It adds only `.github/workflows/codeql.yml` (+48), which is the project's own CI and is not shipped in the package. No watched path
changed (`README.md`, `pyproject.toml`, `skill_scanner/hooks/`, `skill_scanner/config/`), and there's no new release. **No impact**
on AGT-5, and the pin stays at `cisco-ai-skill-scanner==2.3.2`. **Not verified:** read through a fetch agent's summary of the compare API (`gh` denied).

**Drift check 2026-12-03 (scout):** `0162ca4` → `88da640` is one squash commit ("Integrate 14 Skill Scanner pull requests
for review (#316)"), released as **2.3.3** (tag on `88da640`). Watched paths: `skill_scanner/hooks/pre_commit.py` and `README.md`
are identical at both commits (the hook default `use_llm: False` is unchanged, and the README still shows `rev: 2.3.2`). `pyproject.toml` adds one
runtime dependency, `"markdown-it-py>=4.0,<5"`. `[project.scripts]` and the other dependency groups are unchanged. Outside the
watched paths: the behavioural analyzer parses Markdown fences with CommonMark instead of a regex and now also checks single-line
bash fences for downloads. A failed AI Defense API call now emits a HIGH `AIDEFENSE_ANALYSIS_FAILED` finding instead of
nothing, which fits AGT-5's "incomplete is never clean". No new host, subprocess or LLM default was seen. **No impact** on AGT-5.
The pin stays at `cisco-ai-skill-scanner==2.3.2`. Moving AGT-5's example to 2.3.3 needs the owner's yes and a check of the PyPI
artefact hash. **Not verified:** ~92% of the diff (`static.py` +592, `llm_provider_config.py`, `meta_analyzer.py`, new
`javascript_argv_precision.py`) was summarised or not read. That `skill_scanner/config/` is unchanged is inferred from diff ordering. Read via a fetch agent (`gh` denied).

**Drift check 2026-12-08 (scout):** `88da640` → `86d13d3` is one commit, "chore: update Homebrew formula to 2.3.3 (#318)", touching only `Formula/skill-scanner.rb` (the tarball URL and sha256 go from 2.3.2 to 2.3.3, and the formula's resource list changes). `README.md`, `pyproject.toml` and `skill_scanner/hooks/pre_commit.py` are not in the compare, so the drift report lists them only because the pin `f782465` is unmoved. **No impact** on AGT-5. The pin stays at `cisco-ai-skill-scanner==2.3.2`. **Not verified:** the formula's new resource versions (from the API's summary of a truncated diff, said to add `httpcore2`, `httpx2` and `truststore`). Read through a fetch agent because `gh` was unavailable.

## Re-review 2026-12-13 (2.3.3)

**Pin:** `f782465` (2.3.2) → `86d13d3` (9 commits; release **2.3.3** is tagged on `88da640`, and `86d13d3` only adds the Homebrew
formula on top). Re-fetched with `bin/consume.mjs fetch` (815 files, 513 executable, 68 agent-facing; 378 files over the read limit).
Because a watched hook file changed, this run re-ran the consume flow rather than just doing a drift check.

- **`skill_scanner/hooks/pre_commit.py`** (+27/−6; a git pre-commit hook, not an agent hook). I read the whole file at `86d13d3`. It runs
  only `git rev-parse --show-toplevel` and `git diff --cached`/`git diff <from>...<to>` as subprocesses, reads `.skill_scannerrc`, and
  calls the in-process scanner. The default stays `use_llm: False`, and the hook makes no network call of its own: one happens only if a
  user turns on the LLM judge. The only file it writes is `.git/hooks/pre-commit`, and only on an explicit `--install`, which asks
  before overwriting. The change: policy loading moved out of the per-skill `try`, so a policy that fails to load now raises
  `PolicyConfigurationError` and the hook exits `2` instead of skipping each skill and letting the commit through. That is **stricter**.
  Per-skill scan errors are still only warned about.
- **`README.md`** (+3/−3): example pins `@2.3.1` → `@2.3.2` (reusable workflow, `scanner_version`, pre-commit `rev`). The recommended
  workflow still shows `use_llm: true`, which AGT-5 already overrides.
- **`pyproject.toml`**: tighter `litellm` and `pyasn1>=0.6.5` floors, and a new `markdown-it-py>=4.0,<5` runtime dependency (from
  the compare summary and the 12-01/12-03 drift checks; the file wasn't in this run's fetch).
- **`skill_scanner/config/`**: not seen in the compare.

**Impact:** pin move only. No new host, subprocess, install hook or LLM default is in the watched files, and AGT-5 doesn't cite the
pre-commit hook. **No amendment:** AGT-5's example stays `cisco-ai-skill-scanner==2.3.2` until the owner approves 2.3.3 and the PyPI
artefact hash is checked. **Recommendation: approve.**

**Not verified:** the verbatim `pyproject.toml` diff and the `uv.lock` changes (summary only; `pyproject.toml` wasn't fetched locally).
Most of the diff outside the watched files was read only as a model summary of a truncated compare: `static.py`, `patterns.py`,
`bash_taint_tracker.py`, `javascript_argv_precision.py`, the YARA/signature packs and the analyzers. That `skill_scanner/config/` is
unchanged is inferred from the file list. Also not verified: the PyPI 2.3.3 artefact hashes and provenance, `build_analyzers`, and the
378 files `consume.mjs` didn't fully read. `gh` was denied, so the compare and release were read through a fetch agent. Nothing was
installed or run.
