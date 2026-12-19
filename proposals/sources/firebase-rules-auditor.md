# Intake: firebase-security-rules-auditor — firebase/agent-skills @ b5735e5

Reviewed 2026-10-09 via `/engineering-standard:consume` · disposition **distilled** · licence Apache-2.0 · part of the
v1.4 tier-1 set ([skills scan](../v1.4-skills-scan.md)). Fetched content treated as untrusted data; nothing installed or run.

**Executable surface (from `bin/consume.mjs fetch`):** 1 files in scope, 1 agent-facing,
0 executable · hooks: none · subagent injection: False ·
every-prompt injection: False.

**Adopted:** new FB rule — Firestore and Storage rules are tested as code.

**Notes:** Vendor skill (Apache-2.0), prompt-only; written as a red-team persona prompt, which this standard's instruction-file rule avoids — distilled instead of pinned.

**Drift review 2026-12-03 (scout):** `b5735e5` → `e0a4327` is 12 commits. The one watched file,
`skills/firebase-security-rules-auditor/SKILL.md`, has a single additive hunk (`@@ -83,3 +83,9 @@`, +6/−0). It appends a
`## References` section telling the agent to use its web-fetching tool on `https://firebase.google.com/docs/{rules,firestore,storage}/llms.txt`
and to append `.md` to doc URLs. The frontmatter, `allowed-tools` and the audit checklist above line 83 are unchanged.
There are no new hooks, scripts or marketplace files. `.codex-plugin`/`.cursor-plugin` `plugin.json` only bump the version and metadata, and
a non-blocking `.github/CODEOWNERS` was added. **No impact** on FB-3, which distils the checklist only. The skill is not
installed, so the new fetch instruction never reaches an agent. If it ever were installed, the first-party docs fetch would count
as untrusted content under AGT-4. Moving the pin to `e0a4327` is safe once the owner approves. Outside the watched path, sibling
skills now tell the agent to run `deploy --only firestore:rules` and `apphosting:secrets:set`, which is relevant only if they are proposed later
(AGT-17). **Not verified:** read through a fetch agent's diff summary (`gh` denied). The last ~9.8k characters of the diff
(`firestore-rules-creation/SKILL.md`, `firebase-ssr/references/token-transport.md`) and 9 of the 12 commit subjects were summarised, not read verbatim.

**Drift check 2026-12-04 (scout):** `e0a4327` → `2651897` is 2 commits (#217 refactor, #219 Android guides), all 16 files under
`skills/firebase-ai-logic-basics/`. The watched `skills/firebase-security-rules-auditor/SKILL.md` is **not** in the diff, so this has **no impact** on FB-3.
For the record, the sibling skill gains `[AGENT]` directives that tell the agent to `curl` `firebase.google.com/docs/ai-logic/models.md.txt` and Maven
metadata on `dl.google.com`, to run `npx -y firebase-tools@latest init ailogic`, and to add dependencies "using the latest version". Those would conflict
with AGT-5/SUP-1 if that skill were ever proposed. It isn't installed or proposed. The pin can move to `2651897` once the owner approves.
**Not verified:** read through a fetch agent (`gh` denied). The full compare (16 files) was read, but the added Markdown was quoted selectively, not reviewed line by line.

**Drift check 2026-12-07 (scout):** `2651897` → `c95b901` is 1 commit (#265, "Address PR #260 review feedback in firebase-ssr skill"), all under `skills/firebase-ssr/` (Remix guide replaced by React Router, token-transport and Angular/Next.js edits, new advice to send `Cache-Control: private, no-store` on authenticated SSR routes). The watched `skills/firebase-security-rules-auditor/SKILL.md` is identical at both commits (4,610 characters), so this has **no impact** on FB-3. The pin can move to `c95b901` once the owner approves. **Not verified:** the compare response was truncated at about 39K of 91K characters, so `react-router.md` and `token-transport.md` were summarised, not read (`gh` denied).

**Drift check 2026-12-11 (scout):** `c95b901` → `2b37ae2` is 12 commits (#213, #214, #220–#222, #228–#234), all adding setup and capability guides under `skills/firebase-ai-logic-basics/` (iOS, Flutter and web SDKs, chat, streaming, structured output, function calling, search grounding, image generation, on-device inference). The watched `skills/firebase-security-rules-auditor/SKILL.md` is identical at both commits (4,610 characters), so this has **no impact** on FB-3. Its llms.txt doc fetches are unchanged. The pin can move to `2b37ae2` once the owner approves. One thing for later: the new ai-logic guides tell the agent to fetch the latest SDK and model versions at run time ("[AGENT] … query the latest available versions directly from the Google Maven Repository"). That conflicts with SUP-1/AGT-5 pinning if that skill is ever proposed. It isn't installed or proposed. **Not verified:** the compare response was only partly verbatim (about 0–39K and 139–179K of 224K characters), so most of the commit list and every patch outside those ranges were summarised (`gh` denied). The raw SKILL.md at both commits was read in full.

## Re-review 2026-12-13 (scout): `b5735e5` → `2b37ae2`

`2b37ae2` is 27 commits ahead of the pin. Only one of them touches `skills/firebase-security-rules-auditor/`: `e0a4327` (#262, "Add `llms.txt` and `.md` documentation discovery guidance to Firebase Agent Skills"). Its hunk (`@@ -83,3 +83,9 @@`, +6/−0) appends a `## References` section that tells the agent to "Use your web-fetching tooling to read" `https://firebase.google.com/docs/{rules,firestore,storage}/llms.txt` and to append `.md` to doc URLs. A fresh `bin/consume.mjs fetch` at `2b37ae2` reports 1 file, 1 agent-facing, 0 executable, no hooks, no subagent or every-prompt injection, and one hidden-surface flag: `remoteInstructionHosts: firebase.google.com` (AGT-5). The skill dir still holds only `SKILL.md` (4,610 bytes), with no new scripts, hooks or references.

The six-item audit checklist, the admin-bootstrapping note, the 1–5 scoring scale, the JSON output format and the frontmatter are the same as at the pin. **No impact** on FB-3, which already covers authority source, update-vs-create, type checks, size limits and `hasOnly()`/`diff()` with ownership, so there's no amendment and no new rule. The added fetch instruction doesn't reach any agent, because the skill is distilled and not installed. If it ever were installed, the Firebase docs it fetches would be untrusted content under AGT-4/AGT-5. The rules.json pin moves to `2b37ae2`. **Recommendation: approve** (pin move only).

**Not verified:** `gh api …/compare` was denied in this run. The diff hunk came from the `e0a4327` `.diff` and the commit list from the GitHub commits API filtered to the skill path, both read through WebFetch (long lines quoted with ellipses). The SKILL.md at the pin was read as a WebFetch summary, not verbatim. The SKILL.md at `2b37ae2` was read in full from the consume fetch. The other 26 commits (outside the skill dir) were not re-read here; earlier drift checks covered them. The `plugin.json` manifests the fetch downloaded were not inspected.