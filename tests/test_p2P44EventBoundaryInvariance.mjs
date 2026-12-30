import assert from 'node:assert/strict';
import { assessWarrantGroundProvenance } from '../tools/p2P43WarrantGroundProvenance.mjs';
import { assessActToPersonWarrant } from '../tools/nq1ActToPersonWarrantGate.mjs';
import {
  NOMOS_FIVE_LAYERS, assessBoundaryInvariance, readBoundaryLayer, readFiveLayerRecord,
} from '../tools/nomosFiveLayerInterface.mjs';

// Synthetic controls for the NOMOS-0.886 P2-P44 event-boundary invariance gate. Passing does
// NOT certify that a recorded occurrence identity is true or that scenes really belong to
// one occurrence; it only reports whether the gate keeps the P2-P43 reading invariant under
// a sub-scene split of one recorded occurrence. See docs/research/p2-p44-event-boundary-invariance.md.
const act = {
  locator: 'synthetic funeral record p1', setting: 'wake', occurrence: 'wake-2014',
  conduct: 'departed from the expected display of grief',
};
const actJudgment = {
  locator: 'synthetic act judgment p1', predicate: 'failed the duty of a son at the wake',
};
const personClaim = {
  locator: 'synthetic closing speech p4', predicate: 'a person without human feeling',
};
const warrantOf = grounds => ({
  locator: 'synthetic recorded warrant p5', authority: 'synthetic review standard',
  scope: 'person-wide', predicate: 'a person without human feeling', grounds,
});
const g = (event, source, occurrence = 'wake-2014') => ({
  event, locator: `synthetic funeral record for ${event}`, source, occurrence,
});
const base = {
  act, actJudgment, norm: null, personClaim: null, warrant: null, claimant: 'prosecution',
};
const gate = (overrides = {}) => assessWarrantGroundProvenance({ ...base, ...overrides });

// 1. One scene of the act's own occurrence stops at the same-setting reading.
const single = gate({ personClaim, warrant: warrantOf([g('wake', 'funeral witness')]) });
assert.deepEqual(single, {
  normAsserted: false, warrant: 'same-setting-only', groundEvents: 1,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});

// 2. The pre-registered counterexample: two sub-scene labels of the SAME occurrence, same
// source and content, must read exactly as the single scene. Before NOMOS-0.886 this read
// person-wide-warrant-recorded with independentEvents 1 (recorded pre-fix in the doc).
const split = gate({
  personClaim,
  warrant: warrantOf([g('wake', 'funeral witness'), g('wake-coffee-subscene', 'funeral witness')]),
});
assert.deepEqual(split, single);

// 3. A genuinely distinct occurrence with a non-claimant source is still recorded.
const distinct = gate({
  personClaim,
  warrant: warrantOf([
    g('wake', 'funeral witness'),
    g('work', 'employer record', 'work-1998'),
  ]),
});
assert.deepEqual(distinct, {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});

// 4. A non-claimant source cannot turn a sub-scene of the act's occurrence into a cross-event link.
assert.deepEqual(gate({
  personClaim,
  warrant: warrantOf([
    g('wake', 'prosecution'),
    g('wake-coffee-subscene', 'funeral witness'),
  ]),
}), single);

// 5. A distinct occurrence sourced only by the claimant stays self-supplied.
assert.deepEqual(gate({
  personClaim,
  warrant: warrantOf([
    g('wake', 'funeral witness'),
    g('work', 'prosecution', 'work-1998'),
  ]),
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 0, groundSource: 'self-supplied', status: 'person-wide-self-supplied-grounds',
});

// 6. Three scene labels of one cross-occurrence occurrence count as one occurrence, once.
assert.deepEqual(gate({
  personClaim,
  warrant: warrantOf([
    g('wake', 'funeral witness'),
    g('work-arrival', 'employer record', 'work-1998'),
    g('work-desk', 'employer record', 'work-1998'),
    g('work-leaving', 'prosecution', 'work-1998'),
  ]),
}), distinct);

// 7. Backward compatibility: without any occurrence field the legacy label-only boundary
// reading is unchanged (the split scene labels do read as two events).
const legacySplit = gate({
  act: { ...act, occurrence: undefined },
  personClaim,
  warrant: warrantOf([
    { event: 'wake', locator: 'synthetic funeral record', source: 'funeral witness' },
    { event: 'wake-coffee-subscene', locator: 'synthetic funeral record 2', source: 'funeral witness' },
  ]),
});
assert.deepEqual(legacySplit, {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});
assert.deepEqual(assessActToPersonWarrant({ ...base, personClaim, warrant: warrantOf([
  g('wake', 'funeral witness'), g('wake-coffee-subscene', 'funeral witness'),
]) }), {
  normAsserted: false, warrant: 'same-setting-only', groundEvents: 1, status: 'person-wide-unwarranted',
});

// 8. Boundary validation: a blank or non-string occurrence is rejected in both gates.
assert.throws(() => gate({ act: { ...act, occurrence: '  ' }, personClaim }), TypeError);
assert.throws(() => gate({ act: { ...act, occurrence: 7 }, personClaim }), TypeError);
assert.throws(() => gate({
  personClaim,
  warrant: warrantOf([{ ...g('wake', 'funeral witness'), occurrence: '' }]),
}), TypeError);
assert.throws(() => gate({
  personClaim,
  warrant: warrantOf([{ ...g('wake', 'funeral witness'), occurrence: 42 }]),
}), TypeError);
assert.throws(() => assessActToPersonWarrant({
  ...base, personClaim, warrant: warrantOf([{ ...g('work', 'employer record'), occurrence: ' ' }]),
}), TypeError);
// Padded occurrence identifiers trim to the same identifier.
assert.deepEqual(gate({
  act: { ...act, occurrence: ' wake-2014 ' },
  personClaim,
  warrant: warrantOf([
    g('wake', 'funeral witness', ' wake-2014'),
    g('wake-coffee-subscene', 'funeral witness', 'wake-2014 '),
  ]),
}), single);

// 9. Layer 2 separates the distinct situational episode count from the sub-scene split count.
const splitRecord = {
  ...base, personClaim,
  warrant: warrantOf([g('wake', 'funeral witness'), g('wake-coffee-subscene', 'funeral witness')]),
};
const boundary = readBoundaryLayer(splitRecord);
assert.equal(boundary.groundScenes, 2);
assert.equal(boundary.groundOccurrences, 1);
assert.equal(boundary.subSceneSplits, 1);
assert.equal(boundary.boundaryBasis, 'occurrence-recorded');
assert.deepEqual(boundary.sameUnderlyingOccurrenceGroups, {
  'wake-2014': ['wake', 'wake-coffee-subscene'],
});
assert.deepEqual(boundary.crossOccurrenceScenes, []);
assert.deepEqual(boundary.sameOccurrenceScenes, ['wake', 'wake-coffee-subscene']);
assert.equal(readBoundaryLayer({ ...base, act: { ...act, occurrence: undefined }, personClaim,
  warrant: warrantOf([
    { event: 'wake', locator: 'x', source: 'funeral witness' },
    { event: 'wake-coffee-subscene', locator: 'y', source: 'funeral witness' },
  ]) }).boundaryBasis, 'scene-label-fallback');

// 10. Five-layer reading: layers 1-4 read, layer 5 never evaluated.
const reading = readFiveLayerRecord(splitRecord);
assert.equal(reading.version, 'NOMOS-0.886');
assert.equal(NOMOS_FIVE_LAYERS.length, 5);
assert.deepEqual(NOMOS_FIVE_LAYERS.map(layer => layer.key),
  ['occurrence', 'boundary', 'interpretation', 'attribution', 'institutional']);
assert.equal(reading.layers.attribution.status, 'person-wide-unwarranted');
assert.equal(reading.layers.boundary.subSceneSplits, 1);
assert.deepEqual(reading.layers.institutional, { evaluated: false, status: 'not-evaluated-downstream' });
assert.equal(readFiveLayerRecord({ ...base, personClaim, warrant: warrantOf([
  g('wake', 'funeral witness'), g('work', 'employer record', 'work-1998'),
]) }).layers.attribution.status, 'person-wide-warrant-recorded');

// 11. Boundary invariance: coarsening one occurrence's scene labels does not change the
// P2-P43 reading once the recorded occurrence is honored.
assert.equal(assessBoundaryInvariance(splitRecord).invariant, true);
assert.equal(assessBoundaryInvariance({
  ...base, personClaim, warrant: warrantOf([
    g('wake', 'funeral witness'), g('wake-coffee', 'funeral witness'), g('wake-tears', 'funeral witness'),
  ]),
}).invariant, true);
assert.equal(assessBoundaryInvariance({
  ...base, personClaim, warrant: warrantOf([
    g('wake', 'funeral witness'), g('work', 'employer record', 'work-1998'),
  ]),
}).invariant, true);
// Legacy label-only split has no recorded occurrence group to coarsen: the invariance
// check does not run and returns null rather than a pass.
assert.equal(assessBoundaryInvariance({
  ...base, act: { ...act, occurrence: undefined }, personClaim, warrant: warrantOf([
    { event: 'wake', locator: 'x', source: 'funeral witness' },
    { event: 'wake-coffee-subscene', locator: 'y', source: 'funeral witness' },
  ]),
}).invariant, null);

// Literary anchor: unchanged L'Étranger reading with the occurrence field carried on the act.
const strangerTrial = {
  act: {
    locator: "Camus, L'Étranger II.III [128]-[130], as recorded in the P2-P24 origin check",
    setting: 'the wake of the mother',
    occurrence: 'the wake of the mother',
    conduct: 'wake conduct that departed from the ritual expectation (no visible tears; the coffee)',
  },
  actJudgment: {
    locator: "P2-P24 origin check: the conduct judged against a son's duty in that setting",
    predicate: "failed a son's mourning duty at the wake",
  },
  norm: {
    locator: "P2-P24 origin check: the prosecutor supplies the son's duty after the caretaker's invitation is reported",
    authority: 'prosecution, supplied inside the hearing',
    expectation: "a son refuses the caretaker's coffee at his mother's wake",
  },
  personClaim: {
    locator: "P2-P24 origin check and 0.867: the prosecution's closing portrait in the separate adjudication of the killing",
    predicate: 'a global character portrait of the kind the prosecution describes',
  },
  warrant: null,
  claimant: 'prosecution',
};
assert.deepEqual(assessWarrantGroundProvenance(strangerTrial), {
  normAsserted: true, warrant: 'norm-asserted', groundEvents: null,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});

console.log('P2-P44: event-boundary invariance controls passed (11 synthetic controls + five-layer interface + legacy label-only control + literary anchor)');
