// NOMOS NQ-1 act-to-person warrant gate: report whether a recorded person-wide claim
// is carried by a recorded person-wide warrant, or stops at an act-relative judgment.
// See docs/research/p2-p42-nq1-act-to-person-warrant-gate.md.
// Run: node tools/nq1ActToPersonWarrantGate.mjs <record.json> [--json]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SCOPES = ['act-relative', 'person-wide'];

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`Expected a nonempty ${label}`);
  }
  // Identifiers are compared trimmed, so a padded copy of a setting or predicate
  // does not read as a distinct identifier (P2-P43 whitespace control, 2026-12-30).
  return value.trim();
}

function requireObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`Expected a ${label} object`);
  }
  return value;
}

function readNorm(norm) {
  if (norm === null) return null;
  const record = requireObject(norm, 'norm');
  return {
    locator: requireText(record.locator, 'norm locator'),
    authority: requireText(record.authority, 'norm authority'),
    expectation: requireText(record.expectation, 'norm expectation'),
  };
}

function readClaim(claim) {
  if (claim === null) return null;
  const record = requireObject(claim, 'person claim');
  return {
    locator: requireText(record.locator, 'person claim locator'),
    predicate: requireText(record.predicate, 'person claim predicate'),
  };
}

function readGrounds(grounds) {
  if (!Array.isArray(grounds) || !grounds.length) {
    throw new TypeError('Expected a nonempty grounds list');
  }
  const events = [];
  for (const ground of grounds) {
    requireObject(ground, 'ground');
    events.push(requireText(ground.event, 'ground event'));
    requireText(ground.locator, 'ground locator');
  }
  return events;
}

function readWarrant(warrant, hasClaim) {
  if (warrant === null) return null;
  if (!hasClaim) throw new TypeError('A person-wide warrant requires a person-wide claim');
  const record = requireObject(warrant, 'warrant');
  if (!SCOPES.includes(record.scope)) {
    throw new TypeError(`Expected scope as one of ${SCOPES.join(', ')}`);
  }
  return {
    locator: requireText(record.locator, 'warrant locator'),
    authority: requireText(record.authority, 'warrant authority'),
    scope: record.scope,
    predicate: requireText(record.predicate, 'warrant predicate'),
    events: readGrounds(record.grounds),
  };
}

function parseRecord(record) {
  const input = requireObject(record, 'record');
  const act = requireObject(input.act, 'act');
  const judgment = requireObject(input.actJudgment, 'act judgment');
  requireText(act.locator, 'act locator');
  const setting = requireText(act.setting, 'act setting');
  requireText(act.conduct, 'act conduct');
  requireText(judgment.locator, 'act judgment locator');
  requireText(judgment.predicate, 'act judgment predicate');
  const norm = readNorm(input.norm ?? null);
  const personClaim = readClaim(input.personClaim ?? null);
  const warrant = readWarrant(input.warrant ?? null, personClaim !== null);
  return { act: { setting }, norm, personClaim, warrant };
}

// The warrant state given a claim: no warrant, a supplied norm, a warrant that does not
// reach the claim, or a person-wide warrant that cites an event outside the act's setting.
function warrantState(warrant, norm, setting, claim) {
  if (warrant === null) {
    return { warrant: norm === null ? 'unobserved' : 'norm-asserted', groundEvents: null };
  }
  const distinct = [...new Set(warrant.events)];
  if (warrant.scope !== 'person-wide') {
    return { warrant: 'scope-mismatch', groundEvents: distinct.length };
  }
  if (warrant.predicate !== claim.predicate) {
    return { warrant: 'predicate-mismatch', groundEvents: distinct.length };
  }
  const outside = distinct.some(event => event !== setting);
  return {
    warrant: outside ? 'observed' : 'same-setting-only',
    groundEvents: distinct.length,
  };
}

export function assessActToPersonWarrant(record) {
  const { act, norm, personClaim, warrant } = parseRecord(record);
  const normAsserted = norm !== null;
  if (personClaim === null) {
    return { normAsserted, warrant: null, groundEvents: null, status: 'act-relative-only' };
  }
  const state = warrantState(warrant, norm, act.setting, personClaim);
  return {
    normAsserted,
    warrant: state.warrant,
    groundEvents: state.groundEvents,
    status: state.warrant === 'observed'
      ? 'person-wide-warrant-recorded' : 'person-wide-unwarranted',
  };
}

function summarize(result, label) {
  return [
    `act-to-person warrant gate · ${label}`,
    `status: ${result.status}`,
    `warrant: ${result.warrant ?? 'null'}`,
    `norm asserted: ${result.normAsserted}`,
    `ground events: ${result.groundEvents ?? 'null'}`,
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const file = args.find(arg => !arg.startsWith('--'));
  try {
    if (!file || args.some(arg => arg.startsWith('--') && arg !== '--json')) {
      throw new Error('Usage: node tools/nq1ActToPersonWarrantGate.mjs <record.json> [--json]');
    }
    const record = JSON.parse(readFileSync(file, 'utf8'));
    const result = assessActToPersonWarrant(record);
    console.log(json ? JSON.stringify(result, null, 2) : summarize(result, file));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
