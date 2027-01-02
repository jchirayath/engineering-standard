#!/usr/bin/env node
/* DID THE LINT SCAN READ EVERYTHING? Semgrep gives up on a file that takes too
 * long or too much memory, says so only as a warning inside its JSON, and exits
 * 0; a file it skips outright leaves no trace but its absence from the list of
 * files read. Both used to end in "passed": a busy computer lost 128 of one
 * repo's 416 known findings and the gate stayed green.
 *
 * SYNTAX IT CANNOT PARSE is different: no re-run clears it. So it is treated as
 * a finding is: `--baseline` records it (`unparsed`), and only a file that is
 * newly unreadable fails.
 *
 *   node scan-complete.mjs <scan.json> <semgrep exit code> [baseline.json | --record]
 *
 *   node scan-complete.mjs <scan.json> --unparsed      prints those files as JSON
 *
 * Exits 1, naming what was missed, unless the scan is whole. */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

/* Not "Other syntax error": semgrep uses that for its own crashes, which a re-run can clear. */
const PARSE = new Set(['PartialParsing', 'Syntax error', 'Lexical error', 'AST builder error']);
const kindOf = (e) => (Array.isArray(e.type) ? e.type[0] : e.type) || 'error';

/** unparsed(scan) -> the files semgrep could not fully parse, sorted. */
export const unparsed = (scan) => [...new Set(((scan && scan.errors) || []).filter((e) => e.path && PARSE.has(kindOf(e))).map((e) => e.path))].sort();

/** scanProblems({ code, scan, known, accepted, exists }) -> reasons the scan is incomplete ([] when whole).
 *  `known` = files with baseline findings; `accepted` = files already recorded as unparsed. */
export function scanProblems({ code, scan, known = [], accepted = [], exists = () => true }) {
  const out = [];
  if (code !== 0) out.push(`semgrep exited ${code}`);
  if (!scan || !Array.isArray(scan.results) || !Array.isArray(scan.errors) || !scan.paths || !Array.isArray(scan.paths.scanned)) {
    return [...out, 'semgrep wrote no readable result'];
  }
  const byFile = new Map();
  const ok = new Set(accepted);
  for (const e of scan.errors) {
    if (PARSE.has(kindOf(e)) && ok.has(e.path)) continue;
    const k = `${e.path || 'the scan'}: ${kindOf(e)}`;
    byFile.set(k, (byFile.get(k) || 0) + 1);
  }
  for (const [k, n] of byFile) out.push(n > 1 ? `${k} (${n} rules)` : k);
  if (!scan.paths.scanned.length && known.length) out.push('no file was read');   // a new repo may have no code yet
  const read = new Set(scan.paths.scanned);
  for (const p of new Set(known)) if (!read.has(p) && exists(p)) out.push(`${p}: not read, and it has known findings`);
  return out;
}

const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [, , scanFile, code, baseFile] = process.argv;
  const scan = readJson(scanFile);
  if (code === '--unparsed') { console.log(JSON.stringify(unparsed(scan))); process.exit(0); }
  const record = baseFile === '--record';
  const base = baseFile && !record ? readJson(baseFile) : null;
  const known = base ? (base.keys ? base.keys.map((k) => k[1]) : (base.results || []).map((r) => r.path)) : [];
  const bad = scanProblems({ code: Number(code), scan, known, accepted: record ? unparsed(scan) : (base && base.unparsed) || [], exists: (p) => fs.existsSync(p) });
  if (bad.length) {
    console.log(`✗ lint: the scan is incomplete, so its findings cannot be trusted (${bad.length} problem${bad.length === 1 ? '' : 's'}):`);
    for (const b of bad.slice(0, 20)) console.log(`    ${b}`);
    if (bad.length > 20) console.log(`    and ${bad.length - 20} more`);
    console.log('  Out of time or memory: run it again when the computer is less busy. Syntax semgrep cannot parse, or a file');
    console.log('  now ignored on purpose: record it with check.sh --baseline.');
    process.exit(1);
  }
  const part = unparsed(scan);
  if (part.length) console.log(`  ${part.length} file${part.length === 1 ? '' : 's'} semgrep cannot fully parse, so only partly linted: ${part.slice(0, 5).join(', ')}${part.length > 5 ? ', …' : ''}`);
}
