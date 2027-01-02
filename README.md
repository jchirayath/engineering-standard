<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/hero-dark.svg">
    <img src="docs/img/hero-light.svg" alt="engineering-standard: rule counts, how many are checked by tooling, reviewed sources and the daily security scout" width="100%">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/jchirayath/engineering-standard/actions/workflows/selftest.yml"><img src="https://github.com/jchirayath/engineering-standard/actions/workflows/selftest.yml/badge.svg?branch=main" alt="selftest"></a>
  <br>
  <a href="#use-it-in-your-apps"><b>Get started</b></a> ·
  <a href="ENGINEERING_STANDARD.md">The standard</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#claude-code-plugin-every-agent-gets-the-standard">Plugin</a> ·
  <a href="#daily-scout--keeping-the-standard-current">Daily scout</a> ·
  <a href="REFERENCES.md">Sources</a>
</p>

An engineering standard for apps built with AI coding agents — **356 rules** (secure · optimized · shared ·
observable · consistent) — plus the kit and the Claude Code plugin that make it mechanical: hooks that block
unsafe agent actions, an MCP server that hands each agent only the rules for its stack and mode, lint rules,
design-token tooling and CI checks.

Documents: [ENGINEERING_STANDARD.md](ENGINEERING_STANDARD.md) (what to build to) · [APP_REVIEW.md](APP_REVIEW.md)
(how to review against it) · [MODES.md](MODES.md) (which rules apply in quick vs client mode) ·
[REFERENCES.md](REFERENCES.md) (every source it is built on, and why).

## How it works

```mermaid
flowchart LR
  subgraph kit["This repo"]
    STD["ENGINEERING_STANDARD.md<br/>the rules"] --> RJ["build/rules.json"]
    SRC["Reviewed sources<br/>+ daily scout"] -. "PRs you approve" .-> STD
  end
  subgraph app["Your app repo"]
    AG["Claude Code<br/>(or any MCP agent)"] --> CODE["Code"]
    CODE --> CHK["tools/standard/check.sh<br/>tokens · drift · tests · semgrep"]
    CHK --> CI["CI on every push"]
  end
  RJ -- "MCP: rules_for · rule · mode" --> AG
  RJ -- "session start: pillars + mode's rules" --> AG
  HK["Plugin hooks<br/>block secrets, --no-verify,<br/>curl | sh, risky packages"] -- "guard every tool call" --> AG
  kit -- "adopt.sh (pinned release)" --> app
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/rules-by-area-dark.svg">
  <img src="docs/img/rules-by-area-light.svg" alt="Rules per area of the standard, grouped by pillar (Secure, Optimized, Shared, Observable, Consistent, Proven); solid segments are the rules that also apply in quick mode" width="100%">
</picture>

<sub>Generated from <code>build/rules.json</code> by <code>bin/readme-visuals.mjs</code>; CI fails if it drifts. **Quick mode** (prototypes, internal tools) is the security floor; **client mode** (real users) is every rule — see <a href="MODES.md">MODES.md</a>.</sub>

## Use it in your apps

**Once per machine** — install the plugin (every Claude Code session, every repo, gets it):
```
/plugin marketplace add jchirayath/engineering-standard@v1.4.8
/plugin install engineering-standard@engineering-standard
```
and clone the kit at the same release: `git clone --branch v1.4.8 https://github.com/jchirayath/engineering-standard ~/code/engineering-standard`.
Releases are immutable GitHub releases, so a pinned version never changes underneath you (AGT-5, SUP-3).

**Once per app** — from the app's root:
```bash
~/code/engineering-standard/bin/adopt.sh . --mode quick      # prototype / internal tool   (or --mode client)
tools/standard/check.sh --baseline                           # existing app: record today's violations
git add -A && git commit -m "Adopt engineering standard"
```
`adopt.sh` sets the repo up to meet the standard from the first commit:

| It writes | So that |
|---|---|
| `.claude/settings.json` | agents can't read `.env`/secrets or use bypass mode (AGT-1), and the plugin is enabled for **everyone** who opens the repo — teammates, cloud sessions, CI — pinned to the kit's release (`ref: v1.4.1`) |
| `standard.config.json` → `"mode"` | the plugin, checks and reviews apply the quick or client rule set (§0A); websites are always client |
| `CLAUDE.md` | one line pointing at the standard — the plugin delivers the rules, so nothing is restated |
| `tools/standard/`, `.semgrep/standard/` | `check.sh` runs tokens, generated-code drift, agent config, feature→test map and lint |
| `design/` | the app's own token source + icon registry (keep its look; names are shared across apps) |
| `.github/workflows/standard.yml`, `scorecard.yml` | CI runs the same checks on every push (GitHub repos) |
| `SECURITY.md`, `docs/STANDARD_EXCEPTIONS.md` | disclosure policy; the one place deviations are recorded |

**Every day** — just work with Claude in the app. The plugin injects the five pillars, the agent loop and the
mode's rules for the detected stack at session start; blocks secret reads, `--no-verify`, force-push to main,
`curl | sh`, unverified or brand-new packages, loosened tests and destructive commands (`terraform destroy`,
`DROP TABLE`, …) unless you allow them; lints each edited file; and answers `rules_for` / `rule` / `mode` /
`verify_dependency` / `review_plan`. Before saying "done" the agent runs `tools/standard/check.sh` and reports
what it did **not** verify. Use `/engineering-standard:review` before a release and
`/engineering-standard:exception` to record a justified deviation.

**When the app gets real users** (store, public URL, outside users, other people's data): set `"mode": "client"`
in `standard.config.json` (ENF-4) and run `APP_REVIEW.md` profile `standard`. **To upgrade:** check out the new
release tag in the kit, re-run `adopt.sh .` (it moves the repo's pin), run `check.sh`, commit; in Claude Code,
`/plugin marketplace update engineering-standard`. **Other agents** (Cursor, Codex, Copilot, Desktop) can use the MCP
server alone — rules and checks, no hooks (see [Claude Code plugin](#claude-code-plugin-every-agent-gets-the-standard)).

```
bin/adopt.sh <repo> [--site <host> --url <https://…>]   vendor the kit into an app or website repo (idempotent; re-run to upgrade)
bin/check.sh                 tokens → generated-code drift → site build scan → TEST-7 → lint   (vendored as tools/standard/check.sh)
bin/scan-complete.mjs        fails the lint when semgrep gave up on, or skipped, a file (it exits 0 either way)
bin/check-tests.mjs          TEST-7: every feature has tagged unit / integration / e2e / walkthrough tests
site/check-build.mjs         pre-deploy scan of the publish dir (private files, secrets, source maps, mixed content, SRI)
site/check-site.mjs          post-deploy + weekly check of the live URL (TLS, redirects, headers, cookies, exposure, DNS)
site/harden.mjs              APPLIES the website profile to a site repo: computed CSP (inline hashes), headers, https, private-path blocks, security.txt
site/csp.mjs                 derive (suggest) / check (verify) a site's CSP from its own files — verify runs inside check-build
site/headers/                security-header templates: Azure SWA, Netlify, Apache/.htaccess, Caddy, nginx, security.txt
templates/SECURITY.md        vulnerability policy with fix-time targets (VULN-1/2) — adopt.sh copies it if absent
templates/github/scorecard.yml   OpenSSF Scorecard weekly (VULN-6) — adopt.sh installs it in GitHub repos
mappings/ASVS-5.0.md         every OWASP ASVS 5.0 requirement → our rule IDs (covered / partial / gap / n/a)
local/sites.json             YOUR website fleet + expected GA IDs (git-ignored; start from fleet/sites.example.json); fleet/report.mjs renders results
.github/workflows/sites-weekly.yml   Monday check of every hostname → opens/updates/closes a `site-check` issue
design-tokens/schema/        semantic-keys.json — the canonical token + icon names (THEME-4)
design-tokens/scripts/       validate.mjs (keys, refs, WCAG contrast, icons) · build.mjs (css, tailwind4, ts, dart, swift; tailwind = legacy v3) — zero deps
design-tokens/template/      starter tokens + icons that pass validation (copied into a repo's design/ if absent)
semgrep/*.yml                rules (std.<lang>.<rule>), each citing the standard rule it enforces
semgrep/*.{dart,tsx,go,py,swift}  rule tests — run `pipx run semgrep --test semgrep/` after any rule change
```

## Built on

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/built-on-dark.svg">
  <img src="docs/img/built-on-light.svg" alt="What the standard is built on: security standards, formats and quality standards, platform policies, law and regulation, and the reviewed, pinned agent and security projects, each with the rule IDs it informs" width="100%">
</picture>

<sub>Drawn from the scout's standards watch list (<code>sources/scout-policy.json</code>) and the source registry
(<code>sources/registry.json</code>), so a newly watched standard or an approved source PR redraws it. CI fails if it drifts.</sub>

The standard distils public standards, laws, platform policies and reviewed open-source agent projects into
one rule set (with rule IDs) and enforces it. The full list — every source, what each informs, confidence
— is **[REFERENCES.md](REFERENCES.md)**. The main ones:

- **Security:** [OWASP ASVS 5.0](https://owasp.org/www-project-application-security-verification-standard/) (L1–2, full map in
  [mappings/ASVS-5.0.md](mappings/ASVS-5.0.md)) · [OWASP Top 10:2025](https://owasp.org/www-project-top-ten/) ·
  [API Security Top 10](https://owasp.org/API-Security/) · [LLM & Agentic Top 10](https://genai.owasp.org/) ·
  [MASVS](https://mas.owasp.org/MASVS/) · [NIST SP 800-63-4](https://pages.nist.gov/800-63-4/) ·
  [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [SLSA](https://slsa.dev/) ·
  [OpenSSF Scorecard](https://github.com/ossf/scorecard) · [MCP authorization spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- **Platforms & formats:** [OpenTelemetry](https://opentelemetry.io/docs/specs/otel/logs/data-model/) ·
  [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) · [Design Tokens (DTCG)](https://www.designtokens.org/) ·
  [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Core Web Vitals](https://web.dev/articles/vitals) ·
  [Apple App Review](https://developer.apple.com/app-store/review/guidelines/) ·
  [Google Play target API](https://developer.android.com/google/play/requirements/target-sdk) ·
  [Claude Code docs](https://code.claude.com/docs/en/permissions)
- **Law:** [EU Cyber Resilience Act](https://eur-lex.europa.eu/eli/reg/2024/2847/oj) ·
  [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) · [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) ·
  [CCPA regulations / GPC](https://cppa.ca.gov/regulations/)
- **Agent workflow (reviewed, pinned — [sources gateway](#sources-gateway--adding-a-newly-discovered-skill-plugin-or-standard)):**
  [superpowers](https://github.com/obra/superpowers) · [grill-me](https://github.com/mattpocock/skills) ·
  [ponytail](https://github.com/DietrichGebert/ponytail) · [caveman](https://github.com/JuliusBrussee/caveman) ·
  [frontend-design & skill-creator](https://github.com/anthropics/skills)
- **Agent & supply-chain security (reviewed, pinned):** [sandbox-runtime](https://github.com/anthropics/sandbox-runtime) (AGT-2) ·
  [Cisco skill-scanner](https://github.com/cisco-ai-defense/skill-scanner) and [NVIDIA SkillSpector](https://github.com/NVIDIA/SkillSpector) (AGT-5) ·
  [Cloudflare security-audit skill](https://github.com/cloudflare/security-audit-skill) (AGT-2, AGT-13) ·
  [Trail of Bits skills](https://github.com/trailofbits/skills) · GitHub Actions [workflow lockfiles](https://github.blog/changelog/2026-10-28-github-actions-workflow-lockfiles-are-generally-available/) (SEC-17)
- **Claude Code plugins used alongside:** [official marketplace](https://github.com/anthropics/claude-plugins-official) —
  feature-dev, security-review, code-review, simplify, supabase, azure, vercel, playwright, plugin-dev
  ([table](REFERENCES.md#claude-code-plugins--skills-the-standard-uses))

## Runbooks: new repo vs existing repo

The difference: a **new** repo starts clean and every check is blocking from the first commit. An
**existing** repo starts by *measuring*, records today's violations as a baseline so only **new**
violations fail, then burns the baseline down — you never have to stop shipping to adopt it.

### New app repo (day 0)

```bash
mkdir ~/code/<app> && cd ~/code/<app> && git init        # or flutter create / npm create … first
~/code/engineering-standard/bin/adopt.sh .
```
1. Set the app's own colours/fonts in `design/tokens/*.json` and glyphs in `design/icons.json`; run
   `tools/standard/check.sh` — it validates, generates the theme code, and lints.
2. Build the platform core (§1 of the standard) **before** the first feature: config, logger + `record()`,
   authz, HTTP client, errors. Ask Claude: *"Scaffold the platform core for this repo per
   ENGINEERING_STANDARD §1"* (`feature-dev:code-architect` is a good fit).
3. `adopt.sh` already wrote `CLAUDE.md`, `.claude/settings.json` (plugin enabled), the mode and the CI workflow.
4. Add a `tests` block to `standard.config.json` (template in `bin/check-tests.mjs`). Everything is
   **blocking from commit 1** — no baseline.
5. Before the first release: run `APP_REVIEW.md` with profile `quick`.

### Existing app repo

```bash
cd ~/code/<app> && git switch -c adopt-standard
~/code/engineering-standard/bin/adopt.sh .
tools/standard/check.sh --baseline                        # measure; record today's lint violations
```
1. **Measure first:** run `APP_REVIEW.md` with profile `quick` (≈5 agents) to get the P0/P1 list and the
   shared-core map. Fix **P0s before anything else** (secrets, authz, fabricated success).
2. **Tokens:** map the current palette into `design/tokens/*.json` (keep the app's look), swap the
   hand-written theme for the generated one, then codemod screens area by area (`Colors.*` →
   `context.colors.*`, `Icons.*` → `AppIcons.*`). Re-run `--baseline` after each batch so it only shrinks.
3. **Tests:** add the `tests` block with `allowMissing` entries (each with an `until` date) for features
   that lack a kind today; new features get no waiver.
4. Commit what `adopt.sh` wrote (`CLAUDE.md`, `.claude/settings.json`, mode, CI). CI fails only on **new** violations and expired waivers.
5. Track the burn-down: baseline count and waiver count go down every release; delete
   `.semgrep/baseline.json` when it reaches zero. Re-run `APP_REVIEW.md` (`standard`) before a release.

### New website

```bash
~/code/engineering-standard/bin/adopt.sh ~/web/<site> --site swa|netlify|apache|caddy|nginx --url https://<domain>
```
1. Write `deploy.sh` to **stage an allowlist** (copy only the listed public files into a temp dir and upload that) and set
   `standard.config.json → site.publishDir`/`site.forbid`.
2. `node tools/standard/site/harden.mjs . --host <host> --domain <domain>` — writes the header config with a CSP
   computed from the site's own files (report-only first), https redirect, private-path blocks and
   `security.txt`. Re-run it whenever pages change; re-run with `--enforce` after a clean week.
3. In `deploy.sh`: `check-build.mjs "$STAGE" --host <host>` **before** upload (also catches CSP drift and
   config for the wrong server), `check-site.mjs --config standard.config.json` **after** — both abort on ERROR.
4. Add the site to `local/sites.json` (with its GA ID) so the weekly check covers it; add CAA/SPF/DMARC.
5. The first deploy is done when `check-site.mjs` shows **0 errors** on every hostname.

### Existing website

```bash
node ~/code/engineering-standard/site/check-site.mjs https://<domain> https://www.<domain>   # measure the live site
~/code/engineering-standard/bin/adopt.sh ~/web/<site> --site <host> --url https://<domain>
```
1. `node tools/standard/site/harden.mjs . --host <host>` fixes most live ERRORs in one pass (headers, CSP,
   https redirect, directory listing, private paths); deploy, re-run `check-site.mjs`, then `--enforce` the
   CSP after a clean week. Remaining items (GA gaps, vulnerable libraries, DNS) come with a `↳ fix` line.
2. Run `check-build.mjs` on whatever the current deploy uploads; if it fails on the repo root, switch the
   deploy to a staged allowlist (WEB-1).
3. Wire both checks into `deploy.sh`, then schedule a weekly `check-site.mjs` run (cron / CI schedule /
   `/schedule`) across all hostnames.

### Upgrading the kit in any repo
Check out the new release tag in the kit, re-run `adopt.sh` (kit-owned files update; repo-owned files are kept;
settings, mode and `CLAUDE.md` are merged, never overwritten; the plugin pin moves to the new tag), run `tools/standard/check.sh`, commit. `tools/standard/VERSION` records
which kit version a repo is on; the plugin's SessionStart warns when it is behind.

## Per-platform wiring

| Platform | Generated | Wire-up |
|---|---|---|
| Web (CSS) | `design/build/css/tokens.css` | import once; theme = `<html data-theme="light\|dark\|<preset>">`, no attribute follows the OS |
| Tailwind v4 | `design/build/tailwind/theme.css` | in your main CSS: `@import "tailwindcss";` then `@import ".../design/build/css/tokens.css";` and `@import ".../design/build/tailwind/theme.css";` (needs the `css` platform) — **replaces** the default palette/spacing/breakpoints, so `bg-red-500`, `p-4` and `sm:` stop existing; token classes (`bg-surface-base`, `p-md`, `medium:`) follow `data-theme` (COMPAT-4) |
| Tailwind v3 (legacy) | `design/build/tailwind/preset.cjs` | only when `"tailwind"` is listed in `tokens.config.json`: `presets: [require('./design/build/tailwind/preset.cjs')]` + import `tokens.css` once — **replaces** the default palette, so `bg-red-500` stops existing |
| TS | `design/build/ts/tokens.ts`, `icons.tsx` | `<Icon name="action.delete" />`; raw values only for canvas/charts/emails |
| Flutter | `app_tokens.dart`, `app_icons.dart` | `ThemeData(extensions: [AppColors.light])`; screens use `context.colors.statusDanger`, `AppSpace.md`, `AppIcons.actionDelete` |
| SwiftUI | `AppTokens.swift`, `AppIcons.swift` | `AppColors.forScheme(colorScheme)`, `AppIcon.actionDelete` |

Set `design/tokens.config.json` → `{ "platforms": [...], "out": { "dart": "lib/core/design/generated" } }`.

## CI (GitHub Actions)

```yaml
  standard:
    runs-on: ubuntu-latest
    permissions: { contents: read }
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683   # v4.2.2 (SEC-17: pin to SHA)
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4.4.0
        with: { node-version: 22 }
      - run: pipx install semgrep
      - run: tools/standard/check.sh
        env: { CI: "true" }
```
SEC-17 also asks for an Actions lockfile (`gh actions-lock` → `.github/workflows/actions.lock`), so the actions'
own dependencies run at recorded commits too. CI checks that it's current; client mode turns on the "Require
lockfile" policy.

## Claude Code plugin (every agent gets the standard)

This repo is also a Claude Code plugin with an MCP server inside it. Hooks enforce, skills + MCP inform,
CI stays the backstop.

```
/plugin marketplace add jchirayath/engineering-standard
/plugin install engineering-standard@engineering-standard     # user scope = every repo on this machine
```

| Where the agent runs | How it gets the standard |
|---|---|
| Claude Code, any repo | user-scope install: `SessionStart` injects the repo's stack rules; `PreToolUse` blocks secret reads, `--no-verify`, force-push to main, `curl\|sh`, unverified/too-new packages, loosened tests; `PostToolUse` runs the kit semgrep rules on each edited file |
| Cloud sessions, collaborators | repo `.claude/settings.json`: `extraKnownMarketplaces` + `enabledPlugins` (AGT-1) |
| Subagents | inherit the session's hooks and MCP tools; `engineering-standard:standard-reviewer` runs the APP_REVIEW.md lenses read-only |
| Agent SDK | `plugins: [{ type: "local", path: "<clone>" }]` |
| Cursor / Codex / Copilot / Desktop | register only `node <clone>/mcp/server.mjs` — rules and checks, no hooks |
| Everyone (humans too) | `tools/standard/check.sh` in CI — the backstop |

MCP tools (server `standard`): `mode`, `rules_for`, `rule`, `check`, `verify_dependency`, `exception_add`, `review_plan`.

**Modes** (standard §0A, ENF-4): set `"mode": "quick"` or `"client"` (default) in the repo's `standard.config.json`
(or `STANDARD_MODE` for one session). Quick = the security floor, the theme core (one token source, light + dark) and a lean build bar (unit + one e2e test per feature,
TEST-14); client = every rule (four test kinds, TEST-0). `rules_for`, SessionStart, `check-tests.mjs` and
`review_plan` follow the mode; the guard hooks are identical in both. Which rule is in which mode: [MODES.md](MODES.md)
(generated from `plugin/modes.json`).
Commands: `/engineering-standard:adopt`, `:check`, `:review`, `:exception`.
Overrides — set by a human in the environment Claude Code starts with, never inside a command (the agent
writes commands, so it can't grant itself an exception): `STANDARD_ALLOW_YOUNG_DEP=<pkg>` (security fixes only, SUP-1/VULN-5),
`STANDARD_ALLOW_TEST_EDIT=1` (a human approved an assertion change, AGT-8), `STANDARD_STOP_MODE=notify`.

Repos that hand-added the older per-repo `PostToolUse` semgrep hook remove it when they enable the plugin.
After editing `ENGINEERING_STANDARD.md`, run `node bin/build-rules.mjs` and commit `build/rules.json`
(CI runs `--check`: every rule ID defined once, every reference defined, rules.json current, versions match).

## Sources gateway — adding a newly discovered skill, plugin or standard

Nothing third-party reaches your agents directly (AGT-5). To bring something in, give Claude the GitHub link:

```
/engineering-standard:consume https://github.com/<owner>/<repo>            # whole repo
/engineering-standard:consume https://github.com/<owner>/<repo>/tree/main/skills/<name>   # one skill
```

| Step | Who | What happens |
|---|---|---|
| fetch | `bin/consume.mjs fetch` | pins the commit, license, activity; inventories agent-facing files, hooks, MCP servers and code; downloads the readable parts to the git-ignored `local/consume/<id>/` (untrusted data — read, never run) |
| review | the agent | audits what would run, maps every instruction against the standard in both modes (covered · new · **conflict**), picks a disposition: **distilled** (ideas become rules here, cited), **companion** (installed pinned, precedence written down), **reference** or **rejected**; writes `proposals/sources/<id>.md` + `<id>.rules.json` |
| classify | `bin/consume.mjs classify` | scores every new rule against the standard — a near-duplicate must **merge into** the existing rule or say **why it must stand alone** (no rule bloat); puts every new rule in **quick** or **client** mode with a reason: security floor and agent safety → quick; docs, stores, law, operations, polish and SHOULDs → client; low-confidence calls are flagged for review |
| apply | `bin/consume.mjs apply` — after **you approve** | requires a written **rationale** (why this disposition, what it was chosen over), inserts the rules (cited to the source), amends existing ones, updates `plugin/modes.json`, `sources/registry.json`, the tables below and in REFERENCES, regenerates `build/rules.json` / `MODES.md`, runs every check. Never commits. |

The weekly `sources-weekly` workflow opens a `source-drift` issue when a watched file changes upstream, so a
pinned source is re-reviewed before its pin moves. `node bin/sources.mjs --check` runs in CI.

<!-- sources-readme:begin — generated by `node bin/sources.mjs --render` from sources/registry.json; do not edit -->
| Source | Disposition | Rules it informs |
|---|---|---|
| [ponytail](https://github.com/DietrichGebert/ponytail) | distilled | CLEAN-13, CLEAN-5, AGT-14 · CLEAN-5 `shortcut:` comments, APP_REVIEW finding discipline |
| [superpowers](https://github.com/obra/superpowers) | distilled | AGT-11, AGT-12, AGT-13, AGT-14, TEST-15 |
| [grill-me / grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) | distilled | AGT-11 |
| [caveman](https://github.com/JuliusBrussee/caveman) | distilled | AGT-15, AGT-13 |
| [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | companion | THEME-12, UX-1 |
| [skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) | reference | AGT-16 |
| [docker-destructive-guardrails](https://github.com/docker/skills/tree/main/skills/docker-destructive-guardrails) | distilled | AGT-17 |
| [Playwright test agents](https://github.com/microsoft/playwright/tree/main/packages/playwright/src/agents) | distilled | AGT-8 |
| [code-modernization](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-modernization) | distilled | TEST-15 |
| [Trail of Bits skills (agentic-actions-auditor)](https://github.com/trailofbits/skills) | distilled | AGT-6 |
| [Sentry skills (gha-security-review, skill-scanner, iterate-pr)](https://github.com/getsentry/skills) | distilled | AGT-6, AGT-5, AGT-4, AGT-9 |
| [ECC database-migrations](https://github.com/affaan-m/ECC/tree/main/skills/database-migrations) | distilled | COR-7 |
| [Supabase agent skill](https://github.com/supabase/agent-skills/tree/main/skills/supabase) | distilled | SUPA-5 |
| [firebase-security-rules-auditor](https://github.com/firebase/agent-skills/tree/main/skills/firebase-security-rules-auditor) | distilled | FB-3 |
| [Vercel React best practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) | distilled | NEXT-7 |
| [sandbox-runtime (srt)](https://github.com/anthropics/sandbox-runtime) | distilled | AGT-2 |
| [Cisco AI Defense skill-scanner](https://github.com/cisco-ai-defense/skill-scanner) | distilled | AGT-5 |
| [NVIDIA SkillSpector](https://github.com/NVIDIA/SkillSpector) | distilled | AGT-5, AGT-13 |
| [Cloudflare security-audit skill](https://github.com/cloudflare/security-audit-skill) | distilled | AGT-2, AGT-13 |
<!-- sources-readme:end -->

## Daily scout — keeping the standard current

The gateway above handles one source you already found. The scout finds the sources, decides which are worth
consuming, and keeps a record of every decision (standard §7.5).

```mermaid
flowchart LR
  A["07:30 LaunchAgent"] --> B["Discover<br/>GitHub search · watched orgs · web"]
  B --> C{"Hard gates<br/>licence · archived · alive<br/>age · star-farming · fork"}
  C -- fail --> R["Rejected<br/>(recorded with why)"]
  C -- pass --> D["Score 0–100<br/>provenance · maintenance · adoption<br/>surface · gap fit · novelty"]
  D -- "< 50" --> R
  D -- "50–69" --> W["Watch<br/>re-check in 30 days"]
  D -- "≥ 70" --> E["Intake review<br/>+ proposal"]
  E --> F["PR per proposal<br/>applied on a branch from main<br/>every check run"]
  F --> G(["You: merge · close · hold"])
  G -- "next run reads it back" --> L[("sources/candidates.json")]
  F -. email with links .-> G
```

Run it daily, on a schedule or by hand:

```
/engineering-standard:scout                       # the whole run; it stops before anything is applied or committed
```

**Daily, unattended** (macOS; same pattern as a netinventory LaunchAgent):
```bash
python3 -I bin/scout-mail.py set            # once: SMTP settings into the Keychain (blank password = Mail.app)
                                            #   or: python3 -I bin/scout-mail.py import-netinv
bin/scout-jobs.sh start 07:30               # LaunchAgent: daily run at 07:30 · stop | status | logs | run (now)
bin/scout-jobs.sh set-token                 # read-only token for API calls (else unauthenticated, rate-limited)
bin/scout-jobs.sh set-pr-token              # this repo only, Contents + Pull requests write: one PR per proposal
```
Each run updates the long-lived worktree `.claude/worktrees/scout-daily` (branch `scout/daily`) from
`origin/main`, then runs the scout headless with `--permission-mode dontAsk`. Only the command's allowed tools
are available. The file tools refuse anything outside the worktree (`blockReadsOutsideWorkingDirectories`), and
the run **refuses to start on Claude Code older than 2.1.257**, which lacks that setting. It can't read the
private `local/` files or your home credential stores, can't `curl`, commit or push, and has a 90-minute limit. Its
GitHub API calls use a read-only token from the Keychain (`bin/scout-jobs.sh set-token`, a fine-grained token with
public repositories and read-only access); without one the run is unauthenticated (rate-limited; the email says so). Your `gh` login is used only with `SCOUT_ALLOW_GH_TOKEN=1`.
Afterwards the wrapper saves `local/scout/<date>.md` and commits the ledger and proposals to the local `scout/daily`
branch. It then opens a pull request for each proposal (below) and emails the summary when something changed, or a
failure notice. `scout/daily` itself is never pushed.

**Approving what the scout proposes: pull requests.** Replying to the email does nothing, because nothing reads the
inbox. Each proposal becomes its own pull request instead. The wrapper (never the agent) builds a fresh branch
`scout/source/<id>` or `scout/standard/<name>` from `origin/main`, applies the proposal, runs every check and the
self-tests, and opens the PR (labelled `scout`). Every PR description has the same structure:

1. **The recommendation**: approve, hold or reject, with the reasons. It starts from the facts: failing checks or a
   failed gate means reject, and a matrix "watch" means hold. The agent's own verdict can only make it stricter.
2. **Before you merge, confirm**: gate warnings and anything the scout didn't read or run, as a checklist.
3. **What it is**: the repo, licence, pinned commit and stars.
4. **What changes in the standard**: each new rule or amendment quoted, and why this source was chosen over others.
5. **Why it scored** what it did: the six criteria and the hard gates.
6. **Checks run on this branch**, **how to decide**, and the full intake review.

| You do on GitHub (the mobile app works) | The next run records |
|---|---|
| **Merge** the PR | approved: the rule change is in `main`; the candidate is marked approved |
| **Close** it with a comment | rejected, with your comment as the reason (only comments from you or collaborators count; the repo is public) |
| Add the **`hold`** label | watch: re-checked after 30 days; remove the label to undo |
| Nothing | the PR stays open; if it starts to conflict with `main`, the next run rebuilds it |

A second, rolling PR from `scout/ledger` carries only the records (`sources/candidates.json` and the intake reviews).
It changes no rule, so merge it whenever convenient. The email lists the open PRs with their recommendations.

Setup, once: `bin/scout-jobs.sh set-pr-token` opens GitHub's pre-filled form for a fine-grained token limited to this
repository with Contents and Pull requests write access. It is stored in the Keychain and read only after the
agent has exited, so the agent never sees it. It goes to `git push` through a credential helper (never argv) and to
`gh`. Only `scout/*` branches are pushed; the scout never pushes to `main`. Without the token there are no PRs:
decide in Claude Code instead ("approve `<repo>`", "approve the `<standard>` change", "hold `<repo>`",
"reject `<repo>`, because …"), or with `node bin/scout.mjs decide`. Protect `main` (require the selftest check) so
a red PR can't be merged by accident.

| Step | Command | Cost |
|---|---|---|
| what's due | `node bin/scout.mjs due` · `node bin/sources.mjs --upstream` | free: ledger + GitHub API |
| discover | `node bin/scout.mjs discover` (policy searches + watched orgs, since the last run) + web search | API + a few searches |
| gate + score | `node bin/scout.mjs score <repo>…` — gates G1–G6, criteria C1–C4 | API metadata only |
| judge | `node bin/scout.mjs judge <repo> --fit N --novelty N --why "…"` — C5/C6 from the README and the rules | agent reads one README |
| consume | `/engineering-standard:consume` up to the proposal → `node bin/scout.mjs consumed <repo> --as <id>` | full intake, top-ranked only |
| standards | `node bin/scout.mjs standard <id> --note "…"` for each standard due a check | official pages |
| report | `node bin/scout.mjs report` → `local/scout/<date>.md`; `--email` → the owner's summary when something changed | — |
| pull requests | the wrapper runs `bin/scout-pr.mjs` to build, check and open one PR per proposal, and `sync` to read merges, closes and `hold` labels back | GitHub API |
| owner decision | merge, close or `hold` the PR; without PRs, `node bin/scout.mjs decide <repo> --outcome watch\|reject --why "…"` (overrides the matrix, kept on re-score) | — |

Every decision is recorded in [`sources/candidates.json`](sources/candidates.json), so a run skips anything unchanged
and not yet due. The matrix lives in [`sources/scout-policy.json`](sources/scout-policy.json); CI checks that the table
below matches it.

<!-- scout-matrix:begin — generated by `node bin/scout.mjs --render` from sources/scout-policy.json; do not edit -->
**Hard gates** — any failure rejects the candidate:

| Gate | Passes when |
|---|---|
| G1 Licence permits use | licence in allow (pass) or conditional (pass, disposition capped at distilled/reference); otherwise reject |
| G2 Not archived or disabled | repo.archived == false && repo.disabled == false |
| G3 Alive | pushed within maxIdleDays |
| G4 Not brand-new | created ≥ minAgeDays ago, unless the owner is a trusted vendor (SUP-1) |
| G5 No star-farming | for repos younger than 180 days: stars/day ≤ maxStarsPerDay, unless trusted vendor |
| G6 Not a fork or mirror | repo.fork == false (review the upstream instead) |

**Weighted criteria** (each 0–5) → score out of 100:

| Criterion | Weight | Scored by | 5 … 0 |
|---|---|---|---|
| C1 Provenance | 20 | script | 5 trusted vendor org · 4 verified org · 3 org · 2 individual with ≥ 2 years and ≥ 10 public repos · 1 other individual |
| C2 Maintenance | 15 | script | recency of last push (≤ 30d 5 … ≤ 365d 1) + releases/tags + ≥ 3 contributors, averaged |
| C3 Adoption | 10 | script | log10(stars): 0 → 0, 10 → 1.25, 100 → 2.5, 1k → 3.75, 10k → 5 |
| C4 Executable surface | 15 | script after fetch, else 3 | 5 prompt-only · −1 each: hooks, every-prompt/subagent injection, install scripts, network hosts in code, unpinned remote fetch/run · floor 0 |
| C5 Gap fit | 25 | agent | 5 closes a gap in the quick-mode security floor or agent safety · 4 a client-mode security gap · 3 strengthens enforcement of an existing rule (a check, a guard) · 2 client polish · 0 already covered |
| C6 Novelty | 15 | agent | 5 nothing in the standard or registry says this · 3 partial overlap that an amendment would fix · 0 duplicates an existing rule or pinned source |

| Outcome | Score | Action |
|---|---|---|
| **consume** | ≥ 70 | run /engineering-standard:consume to the proposal stage (within budget.maxConsumed); owner approves before apply |
| **watch** | ≥ 50 | keep in the ledger; re-score when it changes or after recheckDays |
| **reject** | ≥ 0 | record why; re-check only after recheckDays or a major release |

Licences (SPDX): **allow** MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, MPL-2.0, CC0-1.0, Unlicense, CC-BY-4.0, GPL-3.0, GPL-3.0-only, GPL-3.0-or-later, LGPL-3.0, LGPL-2.1, GPL-2.0-or-later, Python-2.0, BlueOak-1.0.0, Zlib · **conditional — distil/reference only** CC-BY-SA-4.0, AGPL-3.0, AGPL-3.0-only, AGPL-3.0-or-later, GPL-2.0, GPL-2.0-only, EPL-2.0, EUPL-1.2 · anything else, including no licence, is **denied**.
Daily budget: score ≤ 12, judge ≤ 6, consume ≤ 2, drift re-reviews ≤ 2.
<!-- scout-matrix:end -->

## Keeping this repo clean (it is public)

Your own data never enters git — it lives in the git-ignored [`local/`](local/README.md). Four layers make sure:

| Layer | What it blocks | Set up |
|---|---|---|
| **pre-commit hook** (`.githooks/pre-commit`) | secrets (gitleaks + `.gitleaks.toml`), secret-shaped files (`.env*`, keys, keystores, credentials), anything under `local/`, real site lists, and every term in your private `local/denylist.txt` (domains, app names, analytics IDs, hostnames, emails) | once per clone: `bin/install-hooks.sh` (needs `brew install gitleaks`) |
| **`.gitignore`** | `local/`, `.env*`, keys, credential files | automatic |
| **CI** (`selftest`) | gitleaks over the **full history** (pinned, checksum-verified binary) + `bin/check-public.mjs` | automatic on every push / PR |
| **GitHub** | secret scanning with push protection; force-push and deletion of `main` disabled | repository settings |

The denylist itself is private (it sits in `local/`), so CI can't check your personal terms — that is the hook's
job; never commit with `--no-verify` (the plugin's Bash guard blocks it for agents, ENF-2).

## Releasing

1. Bump `VERSION` (and `.claude-plugin/plugin.json` — `build-rules --check` fails if they differ), regenerate
   (`node bin/build-rules.mjs`), run every check, commit to `main`.
2. `git tag vX.Y.Z && git push origin vX.Y.Z`, then `gh release create vX.Y.Z --notes-file <notes>`. The repository
   has **immutable releases** on, so a published tag can't be moved or deleted — what adopters pin is what they get.
3. Adopted repos move to it when they re-run `adopt.sh` from that tag.

## Changing the kit

- **Token names** (`schema/semantic-keys.json`): adding a key is minor (bump `version`, add it to
  `template/`); renaming or removing is breaking — every app must migrate. Apps never rename; they add
  under `color.domain.*` / `icon.domain.*`.
- **Rules**: every rule gets `ruleid:` and `ok:` cases in the matching fixture; `semgrep --test semgrep/`
  must pass. Bump `VERSION`, then re-run `adopt.sh` in each repo.
- **README images** (`docs/img/*.svg`) are generated from `build/rules.json` and `sources/registry.json`: after a
  rule or source change run `node bin/readme-visuals.mjs` (`consume.mjs apply` and the scout's PRs do it for you;
  CI fails on stale images).
- Put this folder in its own git repo so CI and other machines can pin a version.

## Licence

GNU General Public License v3.0 — see [LICENSE](LICENSE). Copyright (c) 2026 Jacob Chirayath.

Note what this means for adoption: `adopt.sh` **copies** part of the kit into the repo it is
adopting — `tools/standard/`, `.semgrep/standard/`, the CI workflows and the templates — and
those copies carry this same licence. Using the kit to build and check your app places no
licence on *your* app; the GPL applies to the kit's own files and to changes you make to them.
