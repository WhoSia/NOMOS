// NOMOS P2-P43 cross-event ground source boundary for the person-wide warrant.
// Runs the P2-P42 act-to-person warrant gate, then asks whether the cross-event ground
// of an observed warrant comes from a source other than the party asserting the claim.
// See docs/research/p2-p43-warrant-ground-source-boundary.md.
// Run: node tools/p2P43WarrantGroundProvenance.mjs <record.json> [--json]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { assessActToPersonWarrant } from './nq1ActToPersonWarrantGate.mjs';

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`Expected a nonempty ${label}`);
  }
  // Identifiers are compared trimmed (P2-P43 whitespace control, 2026-12-30).
  return value.trim();
}

export function assessWarrantGroundProvenance(record) {
  // P2-P42 validates the base shape and gives the unchanged warrant reading.
  const base = assessActToPersonWarrant(record);
  const claimant = requireText(record.claimant, 'claimant');
  const warrant = record.warrant ?? null;
  const grounds = warrant === null ? [] : warrant.grounds;
  const readGrounds = grounds.map(ground => ({
    event: requireText(ground.event, 'ground event'),
    source: requireText(ground.source, 'ground source'),
  }));
  if (base.warrant !== 'observed') {
    return {
      normAsserted: base.normAsserted,
      warrant: base.warrant,
      groundEvents: base.groundEvents,
      independentEvents: null,
      groundSource: null,
      status: base.status,
    };
  }
  const setting = requireText(record.act.setting, 'act setting');
  const independent = new Set();
  for (const ground of readGrounds) {
    if (ground.event !== setting && ground.source !== claimant) {
      independent.add(ground.event);
    }
  }
  const independentEvents = independent.size;
  const groundSource = independentEvents === 0 ? 'self-supplied' : 'independent';
  return {
    normAsserted: base.normAsserted,
    warrant: base.warrant,
    groundEvents: base.groundEvents,
    independentEvents,
    groundSource,
    status: groundSource === 'independent'
      ? 'person-wide-warrant-recorded' : 'person-wide-self-supplied-grounds',
  };
}

function summarize(result, label) {
  return [
    `warrant ground source gate · ${label}`,
    `status: ${result.status}`,
    `warrant: ${result.warrant ?? 'null'}`,
    `norm asserted: ${result.normAsserted}`,
    `ground events: ${result.groundEvents ?? 'null'}`,
    `independent events: ${result.independentEvents ?? 'null'}`,
    `ground source: ${result.groundSource ?? 'null'}`,
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const file = args.find(arg => !arg.startsWith('--'));
  try {
    if (!file || args.some(arg => arg.startsWith('--') && arg !== '--json')) {
      throw new Error('Usage: node tools/p2P43WarrantGroundProvenance.mjs <record.json> [--json]');
    }
    const record = JSON.parse(readFileSync(file, 'utf8'));
    const result = assessWarrantGroundProvenance(record);
    console.log(json ? JSON.stringify(result, null, 2) : summarize(result, file));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
