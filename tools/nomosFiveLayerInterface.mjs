// NOMOS-0.886 five-layer attribution interface.
// See spec/event-boundary-invariance-886.md and
// docs/research/p2-p44-event-boundary-invariance.md.
//
// [1] occurrence     물리적·사회적 사건 (raw occurrence)
// [2] boundary       사건의 분절과 경계 설정 (boundary / episode identity)
// [3] interpretation 규범적 행위 해석 (normative act interpretation)
// [4] attribution    인물 전체 귀속 (person-wide attribution)
// [5] institutional  제도적 판단·결과 (institutional judgment and consequence)
//
// The interface reads one reader-coded record. It never outputs a merit, moral worth,
// legal guilt, blame, risk or institutional winner; layer 5 is reported as not evaluated.
// Run: node tools/nomosFiveLayerInterface.mjs <record.json> [--json]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { assessWarrantGroundProvenance } from './p2P43WarrantGroundProvenance.mjs';

export const NOMOS_FIVE_LAYERS = Object.freeze([
  Object.freeze({
    layer: 1, key: 'occurrence', korean: '물리적·사회적 사건', english: 'raw occurrence',
    reads: 'act.occurrence, act.setting, warrant.grounds[].occurrence',
  }),
  Object.freeze({
    layer: 2, key: 'boundary', korean: '사건의 분절과 경계 설정', english: 'boundary / episode identity',
    reads: 'ground scene labels, occurrence groups, sub-scene splits',
  }),
  Object.freeze({
    layer: 3, key: 'interpretation', korean: '규범적 행위 해석', english: 'normative act interpretation',
    reads: 'actJudgment, norm',
  }),
  Object.freeze({
    layer: 4, key: 'attribution', korean: '인물 전체 귀속', english: 'person-wide attribution',
    reads: 'personClaim, warrant, claimant (P2-P43 reading)',
  }),
  Object.freeze({
    layer: 5, key: 'institutional', korean: '제도적 판단·결과', english: 'institutional judgment and consequence',
    reads: 'not evaluated by this interface',
  }),
]);

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`Expected a nonempty ${label}`);
  }
  return value.trim();
}

// Layer 2 reading: separates distinct situational episodes (occurrence groups) from the
// scene labels that split them. `subSceneSplits` counts scene labels that add no new
// occurrence. Without a recorded occurrence field the boundary basis is the scene label.
export function readBoundaryLayer(record) {
  const actSetting = requireText(record.act.setting, 'act setting');
  const actOccurrence = record.act.occurrence === undefined
    ? actSetting : requireText(record.act.occurrence, 'act occurrence');
  const rawGrounds = record.warrant?.grounds ?? [];
  const grounds = rawGrounds.map(ground => {
    const scene = requireText(ground.event, 'ground event');
    const occurrence = ground.occurrence === undefined
      ? scene : requireText(ground.occurrence, 'ground occurrence');
    return { scene, occurrence, source: requireText(ground.source, 'ground source') };
  });
  const scenes = new Set(grounds.map(ground => ground.scene));
  const occurrences = new Set(grounds.map(ground => ground.occurrence));
  const groups = {};
  for (const ground of grounds) {
    (groups[ground.occurrence] ??= new Set()).add(ground.scene);
  }
  const sameUnderlyingOccurrenceGroups = Object.fromEntries(
    Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([occurrence, members]) => [occurrence, [...members].sort()]),
  );
  const groundsWithOccurrence = rawGrounds.filter(ground => ground.occurrence !== undefined).length;
  let boundaryBasis;
  if (!grounds.length) boundaryBasis = 'no-grounds';
  else if (groundsWithOccurrence === grounds.length && record.act.occurrence !== undefined) {
    boundaryBasis = 'occurrence-recorded';
  } else if (groundsWithOccurrence === 0 && record.act.occurrence === undefined) {
    boundaryBasis = 'scene-label-fallback';
  } else boundaryBasis = 'partial-occurrence-recorded';

  return {
    actSetting,
    actOccurrence,
    boundaryBasis,
    occurrenceProvenance: {
      actOccurrenceRecorded: record.act.occurrence !== undefined,
      groundsWithOccurrence,
      groundsTotal: grounds.length,
    },
    groundScenes: scenes.size,
    groundOccurrences: occurrences.size,
    subSceneSplits: scenes.size - occurrences.size,
    sameUnderlyingOccurrenceGroups,
    sameOccurrenceScenes: [...new Set(grounds
      .filter(ground => ground.occurrence === actOccurrence)
      .map(ground => ground.scene))].sort(),
    crossOccurrenceScenes: [...new Set(grounds
      .filter(ground => ground.occurrence !== actOccurrence)
      .map(ground => ground.scene))].sort(),
  };
}

// Full five-layer reading. Layers 1-4 are read from the record; layer 5 stays unobserved.
export function readFiveLayerRecord(record) {
  const attribution = assessWarrantGroundProvenance(record);
  const boundary = readBoundaryLayer(record);
  const grounds = (record.warrant?.grounds ?? []).map(ground => ({
    scene: requireText(ground.event, 'ground event'),
    occurrence: ground.occurrence === undefined
      ? requireText(ground.event, 'ground event') : requireText(ground.occurrence, 'ground occurrence'),
    source: requireText(ground.source, 'ground source'),
  }));
  return {
    version: 'NOMOS-0.886',
    layers: {
      occurrence: {
        actOccurrence: boundary.actOccurrence,
        groundOccurrences: [...new Set(grounds.map(ground => ground.occurrence))].sort(),
        recorded: boundary.occurrenceProvenance,
      },
      boundary,
      interpretation: {
        actJudgmentRecorded: true,
        normAsserted: attribution.normAsserted,
      },
      attribution,
      institutional: {
        evaluated: false,
        status: 'not-evaluated-downstream',
      },
    },
  };
}

// Boundary invariance: coarsen every occurrence group to one scene label (the
// lexicographically first member) and re-run the P2-P43 gate. When the recorded occurrence
// identity is honored, refinement of scenes inside one occurrence cannot change the reading.
export function assessBoundaryInvariance(record) {
  const fine = assessWarrantGroundProvenance(record);
  const boundary = readBoundaryLayer(record);
  if (boundary.boundaryBasis !== 'occurrence-recorded') {
    // Without a recorded occurrence identity there is no occurrence group to coarsen:
    // the scene label is the only boundary, so the check cannot run (not a pass).
    return { invariant: null, basis: boundary.boundaryBasis, fine, coarsened: null, differences: [] };
  }
  const canonical = Object.fromEntries(Object.entries(boundary.sameUnderlyingOccurrenceGroups)
    .map(([occurrence, scenes]) => [occurrence, scenes[0]]));
  const groundOf = ground => {
    const scene = requireText(ground.event, 'ground event');
    const occurrence = ground.occurrence === undefined
      ? scene : requireText(ground.occurrence, 'ground occurrence');
    return { ...ground, event: canonical[occurrence] ?? scene };
  };
  let coarsened = null;
  let coarsenedReading = null;
  if (record.warrant?.grounds?.length) {
    coarsened = {
      ...record,
      warrant: { ...record.warrant, grounds: record.warrant.grounds.map(groundOf) },
    };
    coarsenedReading = assessWarrantGroundProvenance(coarsened);
  }
  const keys = ['normAsserted', 'warrant', 'groundEvents', 'independentEvents', 'groundSource', 'status'];
  const differences = coarsenedReading === null
    ? []
    : keys.filter(key => fine[key] !== coarsenedReading[key])
      .map(key => ({ key, fine: fine[key], coarsened: coarsenedReading[key] }));
  return {
    invariant: differences.length === 0,
    basis: boundary.boundaryBasis,
    fine,
    coarsened: coarsenedReading,
    differences,
  };
}

function summarize(reading) {
  const b = reading.layers.boundary;
  const a = reading.layers.attribution;
  return [
    'NOMOS-0.886 five-layer reading',
    `[1] occurrence: ${reading.layers.occurrence.actOccurrence}`,
    `[2] boundary: scenes ${b.groundScenes} · occurrences ${b.groundOccurrences} · sub-scene splits ${b.subSceneSplits} · basis ${b.boundaryBasis}`,
    `[3] interpretation: norm asserted ${reading.layers.interpretation.normAsserted}`,
    `[4] attribution: ${a.status} (warrant ${a.warrant ?? 'null'}, independent events ${a.independentEvents ?? 'null'})`,
    `[5] institutional: ${reading.layers.institutional.status}`,
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const file = args.find(arg => !arg.startsWith('--'));
  try {
    if (!file || args.some(arg => arg.startsWith('--') && arg !== '--json')) {
      throw new Error('Usage: node tools/nomosFiveLayerInterface.mjs <record.json> [--json]');
    }
    const record = JSON.parse(readFileSync(file, 'utf8'));
    const reading = readFiveLayerRecord(record);
    console.log(json ? JSON.stringify(reading, null, 2) : summarize(reading));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
