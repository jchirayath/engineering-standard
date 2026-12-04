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
