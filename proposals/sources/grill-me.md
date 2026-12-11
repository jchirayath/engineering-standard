# Intake: grill-me — mattpocock/skills @ 49dd158

Reviewed 2026-10-09 · disposition **distilled** · entry in `sources/registry.json`. Fetched content was treated as untrusted data; nothing was installed or run.

**What it is.** `grill-me` is a pointer to `skills/productivity/grilling/SKILL.md` (~430 words): interview the owner in
numbered rounds over a design tree, each question with a recommended answer that "yes" accepts; look facts up yourself; the
decisions are the user's; stop when nothing is silently assumed and the user confirms. MIT. No code. Writes nothing.

**Adopted.** AGT-11 — rounds, recommendations, fact-finding by the agent, no silent assumptions — bounded per mode (quick: one
round, only when ambiguous), with the standard's client-mode branches (SEC-20 trust boundaries, AZ-1 roles/fields, BL-2
limits, HELP-1 help) and decisions written to ADRs / the PR.

| grill-me | Standard | Resolution |
|---|---|---|
| unbounded by design | quick mode's lean bar | AGT-11 bounds it in quick |
| writes no artifact | REPO-1 ADRs, SEC-20, AZ-1, BL-2 docs | AGT-11 records decisions |
| generic branches | the standard's required docs | named in AGT-11 (client) |
| "yes accepts my recommendation" can drift weaker | modes | recommendations never weaker than the mode |

Overlaps with superpowers *brainstorming* and ponytail *ultra* — AGT-11 is the single clarify step; neither of those is loaded.

**Drift review 2026-11-13 (scout):** `49dd158` → `5863806` (10 commits). The only watched-file change is one line in
`skills/productivity/grilling/SKILL.md` (upstream 7739eae, #1341): "dispatch a sub-agent to find it" became "dispatch a
sub-agent with a fresh context window to find it". `grill-me/SKILL.md` is unchanged. AGT-11 says only that the agent looks
facts up itself, not how it does that, so this has **no impact**. Moving the pin to `5863806` is safe once the owner approves
(the registry is edited by hand, not by the scout).

**Drift review 2026-12-05 (scout):** `5863806` → `f72828b` (37 commits, 67 files; GitHub's compare diff timed out, so the two
watched files were compared as raw text at both commits). `grill-me/SKILL.md` is identical. `grilling/SKILL.md` loses one
sentence and gains nothing: "Don't block on it: a running exploration is an unsettled prerequisite, so only the questions
downstream of it wait for the sub-agent to report; ask the rest of the frontier now." Questions are still asked in numbered
rounds with a recommended answer, facts are still looked up by a sub-agent, and the session still ends when the frontier is
empty. AGT-11 doesn't say how fact-finding is scheduled, so this has **no impact**. No hooks, scripts or network calls. Pin not
moved (the owner moves it by hand). **Not verified:** the other 65 changed files (outside the watched paths).

**Drift check 2026-12-06 (scout):** upstream is now `c31e169` (38 commits past the pin `5863806`, 1 past yesterday's
`f72828b`). The drift report still lists `grilling/SKILL.md` because it compares against the unmoved pin. The raw file at
`f72828b` and at `c31e169` is identical (same 1,885 characters), and `grill-me/SKILL.md` at `c31e169` is still the 6-line pointer
("Call the Skill tool with \"grilling\"."). **No impact** on AGT-11; no hooks, scripts or network calls. Pin not moved.
**Not verified:** the commit outside the watched paths (`gh` was unavailable; the files were compared through a fetch agent).

**Drift check 2026-12-07 (scout):** upstream is now `b2fb441` (4 commits past yesterday's `c31e169`: #1565 teach glossary cleanup, #1566 setup-matt-pocock-skills wording, #1567 docs on disableBundledSkills, #1568 setup-ts-deep-modules). `grilling/SKILL.md` (1,885 characters) and `grill-me/SKILL.md` (157 characters) are identical at `c31e169` and `b2fb441`. **No impact** on AGT-11; no hooks, scripts or network calls. Pin not moved. **Not verified:** the file lists of 3 of the 4 commits (GitHub's compare page timed out). The files were compared as text through a fetch agent because `gh` was unavailable.

**Drift check 2026-12-09 (scout):** upstream is now `1fffdf0` (2 commits past `b2fb441`: #1571 declares the plugin version in `marketplace.json` and syncs it with a local-only `scripts/sync-plugin-version.mjs`; #1574 "grilling: done means every fact looked up"). `grilling/SKILL.md` changes one line (1,885 → 1,907 characters): the done criterion "every branch of the design tree visited, nothing left silently assumed" becomes "every branch of the design tree visited, every fact looked up, nothing left silently assumed". `grill-me/SKILL.md` is unchanged (the 157-character pointer). AGT-11 already makes the agent look facts up itself, so this restates it: **no impact**. No hooks, install steps or network calls. Pin not moved. **Not verified:** the full changed line verbatim (the fetch tool quoted the fragments around it). Read through a fetch agent because `gh` was unavailable.

**Drift check 2026-12-11 (scout):** upstream is now `26fa27a`, 5 commits past `1fffdf0`: #1480 ask-matt on-ramps, #1577 an ADR in domain-modeling that #1578 then reverts, #1580 a tdd mock-drift anti-pattern, and #1583, which makes `AGENTS.md` a regular file and drops the `CLAUDE.md` symlink. `AGENTS.md` has the same blob as the old `CLAUDE.md`, so its instructions to run `claude plugin validate` and `scripts/link-skills.sh` aren't new. `grilling/SKILL.md` (1,907 characters) and `grill-me/SKILL.md` (157 characters) are identical at both commits. The drift report lists `grilling/SKILL.md` only because it compares against the unmoved pin. **No impact** on AGT-11: no hooks, install scripts or network calls were added. Pin not moved. **Not verified:** one of the 8 files GitHub counts as changed couldn't be identified because the compare API response was truncated. The rest of the diff was read verbatim from the `.patch` through a fetch agent, because `gh` was unavailable.
