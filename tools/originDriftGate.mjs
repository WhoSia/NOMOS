// NOMOS origin-drift gate: a standing guard against localization drift, i.e. a run of
// consecutive research steps that stays inside one domain and stops returning to the
// founding question. Owner warning, 2026-11-21 (NOMOS 12): the early ambition must not
// shrink into a locally tidy sub-case. See docs/origin-drift-gate.md.
// Run: node tools/originDriftGate.mjs research/current.md [--threshold 3] [--json]
//      node tools/originDriftGate.mjs --commits <git-log.txt> [--threshold 3] [--json]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const DEFAULT_THRESHOLD = 3;

// Anchors for a step that returns to the founding question (docs/origin.md).
export const ORIGIN_ANCHORS = [
  /\bcamus\b/i,
  /\bmeursault\b/i,
  /l['’]étranger/i,
  /\bthe stranger\b/i,
  /\bperson-wide\b/i,
  /\bact-relative\b/i,
  /\bfounding (?:question|ambition)\b/i,
  /\borigin\b/i,
  /\bnormative field\b/i,
  /\bphysical field\b/i,
  /\bsocial physics\b/i,
  /\babsurdity\b/i,
  /\bsingularity\b/i,
  /\brevolt\b/i,
  /révolte/i,
  /특이점/,
  /규범적\s*장/,
  /물리적\s*장/,
  /반항/,
];

// Descriptive domain labels; not a taxonomy and not a score.
export const DOMAIN_LEXICON = {
  'record-afterlife': [
    'correction', 'corrected', 'receipt', 'withdrawn', 'withdraw', 'usePermission',
    'use permission', 'statedPurpose', 'stated purpose', 'post-receipt', 'permitted-use',
    'record afterlife', 'record-afterlife', 'decision-pair', 'decision pair',
    'reason-transition', 'criminal record', 'FCRA', 'Penal Code', 'SCHUFA',
    'Dun & Bradstreet', 'CFPB', 'FRE 609', 'recipient', 'visa', 'No Fly',
    'credit report', 'reclassification', 'decision record', 'decision-record',
    'authorized-use', 'use-permission', 'purpose-bound', 'withdrawn-source',
    'post-receipt-citation', 'permitted-use-recorded', 'decision authority',
    'Ibrahim', 'Patrick', 'Kashem', 'Fikre', 'Cortez', 'Federal Water', 'Rhodes', 'Chenery',
  ],
  'review-routing': [
    'router', 'routing', 'review independence', 'feedback restoration', 'review divergence',
    'divergence replication', 'calibration', 'shadow audit', 'counter-routing',
  ],
  'remediation-authority': [
    'remedy', 'remediation', 'restitution', 'interim protection', 'recall triage',
    'systemic reopening', 'successor duties', 'joint repair', 'residual accountability',
    'retroactive saving', 'temporal authority', 'remedial evidence', 'renewal evidence',
  ],
  'person-attribution': [
    'credibility', 'testimony', 'person predicate', 'essentialization', 'character trait',
    'attribution persistence', 'Hayden', 'Mischel', 'Ko 2016', 'Steblay', 'Wistrich',
    'Kunda', 'Holyoak', 'Fricker', 'Dotson', 'Rider', 'Tripodi',
  ],
};

// Named cases used only to report which case cluster a localized run cites.
export const CASE_NAMES = [
  'Ibrahim', 'Patrick', 'Kashem', 'Fikre', 'Cortez', 'Federal Water', 'Rhodes',
  'Chenery', 'Hayden', 'Mischel', 'Ko 2016', 'Steblay', 'Wistrich', 'Kunda', 'Holyoak',
  'Fricker', 'Dotson', 'Rider', 'Tripodi', 'Dun & Bradstreet', 'SCHUFA', 'CFPB',
];

function escapeRegExp(term) {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function termPattern(terms) {
  return new RegExp(`\\b(?:${terms.map(term => `${escapeRegExp(term)}s?`).join('|')})\\b`, 'gi');
}

const domainPatterns = Object.entries(DOMAIN_LEXICON)
  .map(([name, terms]) => [name, termPattern(terms)]);
const casePatterns = CASE_NAMES.map(name => [
  name, new RegExp(`\\b${escapeRegExp(name)}\\b`, 'i'),
]);

function countMatches(pattern, text) {
  return (text.match(pattern) || []).length;
}

function requireId(value, label = 'step id') {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`Expected a nonempty ${label}`);
  }
  return value;
}

// Highest-scoring domain, or null when nothing matches or the top two tie.
export function detectDomain(text) {
  let bestName = null;
  let bestCount = 0;
  let tied = false;
  for (const [name, pattern] of domainPatterns) {
    const count = countMatches(pattern, text);
    if (count > bestCount) {
      bestName = name;
      bestCount = count;
      tied = false;
    } else if (count === bestCount && count > 0) {
      tied = true;
    }
  }
  return bestCount > 0 && !tied ? bestName : null;
}

export function detectOriginReturn(text) {
  return ORIGIN_ANCHORS.some(pattern => pattern.test(text));
}

export function detectCases(text) {
  return casePatterns.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

// Explicit fields win over text classification so a curated ledger can override the lexicon.
export function classifyStep(step) {
  if (!step || typeof step !== 'object') throw new TypeError('Expected a step object');
  const id = requireId(step.id);
  const title = typeof step.title === 'string' ? step.title : '';
  const body = typeof step.text === 'string' ? step.text : '';
  const text = `${title}\n${body}`;
  const originReturned = typeof step.originReturned === 'boolean'
    ? step.originReturned : detectOriginReturn(text);
  let domain;
  if (Object.hasOwn(step, 'domain')) {
    domain = step.domain === null ? null : requireId(step.domain, 'domain');
  } else {
    domain = detectDomain(text);
  }
  let cases;
  if (Object.hasOwn(step, 'cases')) {
    if (!Array.isArray(step.cases)) throw new TypeError('Expected cases as an array');
    cases = step.cases.map(value => requireId(value, 'case name'));
  } else {
    cases = detectCases(text);
  }
  return { id, title, originReturned, domain, cases };
}

// Parse `## P2-Pxx — Title` sections of research/current.md; other sections are skipped.
export function parseResearchHead(markdown) {
  if (typeof markdown !== 'string') throw new TypeError('Expected markdown text');
  const lines = markdown.split(/\r?\n/);
  const steps = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^##\s+(P2-P\d+)\s+—\s+(.+?)\s*$/);
    if (heading) {
      current = { id: heading[1], title: heading[2], lines: [] };
      steps.push(current);
      continue;
    }
    if (/^##\s/.test(line)) {
      current = null;
      continue;
    }
    if (current) current.lines.push(line);
  }
  return steps.map(step => ({ id: step.id, title: step.title, text: step.lines.join('\n') }));
}

// Parse `git log --format='%h %ad %s' --date=short` (the date is optional). One line, one step.
export function parseCommitLog(logText) {
  if (typeof logText !== 'string') throw new TypeError('Expected commit log text');
  const steps = [];
  for (const line of logText.split(/\r?\n/)) {
    const row = line.trim().match(/^([0-9a-f]{7,40})\s+(?:(\d{4}-\d{2}-\d{2})\s+)?(.+)$/);
    if (!row) continue;
    steps.push({ id: row[1], title: row[3], date: row[2] ?? null });
  }
  return steps;
}

// A localization-drift window is threshold or more consecutive localized steps (no origin
// return, one shared domain). A run one step short is reported as a watch.
export function assessOriginDrift(inputSteps, { threshold = DEFAULT_THRESHOLD } = {}) {
  if (!Array.isArray(inputSteps) || !inputSteps.length) {
    throw new TypeError('Expected a nonempty array of steps');
  }
  if (!Number.isInteger(threshold) || threshold < 1) {
    throw new RangeError('Expected threshold as a positive integer');
  }
  const steps = inputSteps.map(classifyStep);
  const ids = new Set();
  for (const step of steps) {
    if (ids.has(step.id)) throw new TypeError(`Duplicate step id: ${step.id}`);
    ids.add(step.id);
  }

  const windows = [];
  let run = null;
  let maxRun = null;

  function closeRun() {
    if (!run) return;
    const length = run.end - run.start + 1;
    if (maxRun === null || length > maxRun.length) {
      maxRun = { length, from: steps[run.start].id, to: steps[run.end].id, domain: run.domain };
    }
    if (length >= threshold - 1) {
      const slice = steps.slice(run.start, run.end + 1);
      const union = [...new Set(slice.flatMap(step => step.cases))].sort();
      const shared = union.filter(name => slice.every(step => step.cases.includes(name)));
      windows.push({
        kind: length >= threshold ? 'localization-drift' : 'localization-watch',
        from: slice[0].id,
        to: slice[slice.length - 1].id,
        length,
        domain: run.domain,
        cases: union,
        sharedCases: shared,
      });
    }
    run = null;
  }

  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index];
    const localized = !step.originReturned && step.domain !== null;
    if (!localized) {
      closeRun();
    } else if (run && run.domain === step.domain) {
      run.end = index;
    } else {
      closeRun();
      run = { domain: step.domain, start: index, end: index };
    }
  }
  closeRun();

  const drift = windows.filter(window => window.kind === 'localization-drift');
  const warnings = windows.map(window => (window.kind === 'localization-drift'
    ? `LOCALIZATION-DRIFT: ${window.from}..${window.to} (${window.length} consecutive localized `
      + `steps in ${window.domain}, threshold ${threshold}); cases: ${window.cases.join(', ') || 'none'}`
    : `WATCH: ${window.from}..${window.to} (${window.length} of ${threshold} consecutive localized `
      + `steps in ${window.domain}); one more step without an origin return triggers localization-drift`));

  return {
    threshold,
    stepCount: steps.length,
    localizedSteps: steps.filter(step => !step.originReturned && step.domain !== null).length,
    originReturns: steps.filter(step => step.originReturned).map(step => step.id),
    maxLocalizedRun: maxRun,
    status: drift.length ? 'LOCALIZATION-DRIFT' : windows.length ? 'WATCH' : 'CLEAR',
    windows,
    warnings,
  };
}

function readInput(path) {
  return readFileSync(path, 'utf8');
}

function summarize(result, label) {
  const lines = [
    `origin-drift gate · ${label} · ${result.stepCount} steps · threshold ${result.threshold}`,
    `status: ${result.status}`,
    `origin returns: ${result.originReturns.join(', ') || 'none'}`,
    `max localized run: ${result.maxLocalizedRun
      ? `${result.maxLocalizedRun.length} (${result.maxLocalizedRun.from}..${result.maxLocalizedRun.to}, ${result.maxLocalizedRun.domain})`
      : 'none'}`,
    ...result.warnings,
  ];
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  let threshold = DEFAULT_THRESHOLD;
  let json = false;
  let commitsPath = null;
  let headPath = null;
  try {
    for (let index = 0; index < args.length; index += 1) {
      const arg = args[index];
      if (arg === '--json') json = true;
      else if (arg === '--threshold') threshold = Number(args[index += 1]);
      else if (arg === '--commits') commitsPath = args[index += 1];
      else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
      else headPath = arg;
    }
    if (!headPath && !commitsPath) {
      throw new Error('Usage: node tools/originDriftGate.mjs <research-head.md> | --commits <git-log.txt>');
    }
    const steps = commitsPath
      ? parseCommitLog(readInput(commitsPath))
      : parseResearchHead(readInput(headPath));
    const result = assessOriginDrift(steps, { threshold });
    console.log(json ? JSON.stringify(result, null, 2)
      : summarize(result, commitsPath ? `commits ${commitsPath}` : `research head ${headPath}`));
    if (result.status === 'LOCALIZATION-DRIFT') process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
