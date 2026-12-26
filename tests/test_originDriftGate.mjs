import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_THRESHOLD,
  assessOriginDrift,
  classifyStep,
  detectCases,
  detectDomain,
  detectOriginReturn,
  parseCommitLog,
  parseResearchHead,
} from '../tools/originDriftGate.mjs';

// Synthetic controls for the origin-drift gate. Passing does not judge whether a
// research step is valuable; it only reports direction (localized run vs origin return).

const localized = (id, domain = 'record-afterlife', extra = {}) => ({
  id, title: id, text: '', domain, originReturned: false, cases: [], ...extra,
});
const origin = (id, domain = 'record-afterlife') => ({
  id, title: id, text: '', domain, originReturned: true, cases: [],
});

// 1. Three consecutive localized steps in one domain trigger localization drift.
const first = assessOriginDrift([localized('s1'), localized('s2'), localized('s3')]);
assert.equal(DEFAULT_THRESHOLD, 3);
assert.equal(first.status, 'LOCALIZATION-DRIFT');
assert.deepEqual(first.windows, [{
  kind: 'localization-drift', from: 's1', to: 's3', length: 3,
  domain: 'record-afterlife', cases: [], sharedCases: [],
}]);
assert.deepEqual(first.originReturns, []);
assert.match(first.warnings[0], /^LOCALIZATION-DRIFT: s1\.\.s3 \(3 consecutive localized steps/);

// 2. Two consecutive localized steps alone are a watch, not a drift.
const second = assessOriginDrift([localized('s1'), localized('s2')]);
assert.equal(second.status, 'WATCH');
assert.equal(second.windows[0].kind, 'localization-watch');
assert.match(second.warnings[0], /^WATCH: s1\.\.s2 \(2 of 3 consecutive localized steps/);

// 3. An origin return in the middle resets the run.
const reset = assessOriginDrift([
  localized('s1'), localized('s2'), origin('o3'), localized('s4'), localized('s5'),
]);
assert.equal(reset.status, 'WATCH');
assert.deepEqual(reset.windows.map(window => [window.from, window.to]), [['s1', 's2'], ['s4', 's5']]);
assert.deepEqual(reset.originReturns, ['o3']);

// 4. An origin return after two localized steps does not erase the drift that follows.
const after = assessOriginDrift([
  localized('s1'), origin('o2'), localized('s3'), localized('s4'), localized('s5'),
]);
assert.equal(after.status, 'LOCALIZATION-DRIFT');
assert.deepEqual(after.windows.map(window => [window.kind, window.from, window.to]),
  [['localization-drift', 's3', 's5']]);

// 5. Switching domains ends the run: a run is single-domain by definition.
const switched = assessOriginDrift([
  localized('a1'), localized('a2'), localized('b1', 'review-routing'),
  localized('b2', 'review-routing'), localized('b3', 'review-routing'),
]);
assert.equal(switched.status, 'LOCALIZATION-DRIFT');
assert.deepEqual(switched.windows.map(window => [window.kind, window.domain, window.from, window.to]), [
  ['localization-watch', 'record-afterlife', 'a1', 'a2'],
  ['localization-drift', 'review-routing', 'b1', 'b3'],
]);
const alternating = assessOriginDrift([
  localized('a1'), localized('b1', 'review-routing'),
  localized('a2'), localized('b2', 'review-routing'), localized('a3'),
]);
assert.equal(alternating.status, 'CLEAR');
assert.deepEqual(alternating.windows, []);

// 6. A step with no detected domain is neutral and breaks the run.
const neutral = assessOriginDrift([
  localized('s1'), localized('s2'), localized('n3', null), localized('s4'), localized('s5'),
]);
assert.equal(neutral.status, 'WATCH');
assert.deepEqual(neutral.windows.map(window => [window.from, window.to]), [['s1', 's2'], ['s4', 's5']]);

// 7. A longer run is one window, and the reported case cluster is the union/intersection.
const cases = assessOriginDrift([
  localized('s1', 'record-afterlife', { cases: ['Ibrahim'] }),
  localized('s2', 'record-afterlife', { cases: ['Patrick', 'Ibrahim'] }),
  localized('s3', 'record-afterlife', { cases: ['Ibrahim', 'Fikre'] }),
  localized('s4', 'record-afterlife', { cases: ['Cortez'] }),
]);
assert.equal(cases.status, 'LOCALIZATION-DRIFT');
assert.equal(cases.windows.length, 1);
assert.equal(cases.windows[0].length, 4);
assert.deepEqual(cases.windows[0].cases, ['Cortez', 'Fikre', 'Ibrahim', 'Patrick']);
assert.deepEqual(cases.windows[0].sharedCases, []);
assert.equal(cases.maxLocalizedRun.length, 4);

// 8. Text classification: origin anchors, domains and case names.
assert.equal(detectOriginReturn('The research program returns to L\'Étranger and its action-to-person inference.'), true);
assert.equal(detectOriginReturn('re-center the original Camus problem of act-relative versus person-wide warrant'), true);
assert.equal(detectOriginReturn('Add twelve pre-registered synthetic controls for the use-permission gate'), false);
assert.equal(detectDomain('Gate post-receipt citations on a dated, purpose-bound use permission'), 'record-afterlife');
assert.equal(detectDomain('Counter-routing and review independence for the router'), 'review-routing');
assert.equal(detectDomain('Turn Off Attribution Trailers And Point Claude At The Agent Rules'), null);
assert.equal(detectDomain('turn off attribution trailers'), null);
assert.deepEqual(detectCases('Add Cortez as a recipient readback control after Federal Water'), ['Cortez', 'Federal Water']);
assert.deepEqual(detectCases('A generic sentence about records'), []);

// 9. Explicit fields override the text classifier.
assert.deepEqual(classifyStep({ id: 'x', title: 'Camus origin question', originReturned: false, domain: null }),
  { id: 'x', title: 'Camus origin question', originReturned: false, domain: null, cases: [] });
assert.deepEqual(classifyStep({ id: 'y', title: 'plain title', text: 'Camus and Meursault' }).originReturned, true);

// 10. Boundary validation.
assert.throws(() => assessOriginDrift([]), TypeError);
assert.throws(() => assessOriginDrift('not an array'), TypeError);
assert.throws(() => assessOriginDrift([localized('s1')], { threshold: 0 }), RangeError);
assert.throws(() => assessOriginDrift([localized('s1')], { threshold: 1.5 }), RangeError);
assert.throws(() => assessOriginDrift([localized('s1'), localized('s1')]), TypeError);
assert.throws(() => assessOriginDrift([{ id: ' ', domain: 'd', originReturned: false }]), TypeError);
assert.throws(() => assessOriginDrift([{ id: 's1', domain: 42, originReturned: false }]), TypeError);
assert.throws(() => assessOriginDrift([{ id: 's1', domain: 'd', originReturned: false, cases: 'x' }]), TypeError);

// 11. Parsers: only `## P2-Pxx — Title` sections become research steps.
const sampleHead = [
  '## Evidence from paired institutional acts',
  '- an origin-flavoured line outside any gate section',
  '## P2-P37 — Evidence ceilings, not case-count expansion',
  'Corrections and receipts stay separate.',
  '## P2-P38 — Philosophical origin and legitimacy of person-wide inference',
  'The research program returns to *L\'Étranger*.',
  '## P2-P40 — Dated correction, receipt and the authorized-use gate',
  'The gate adds two bridges.',
].join('\n');
const parsed = parseResearchHead(sampleHead);
assert.deepEqual(parsed.map(step => step.id), ['P2-P37', 'P2-P38', 'P2-P40']);
assert.equal(parsed[0].title, 'Evidence ceilings, not case-count expansion');
assert.equal(parsed[2].text.includes('two bridges'), true);
const parsedVerdict = assessOriginDrift(parsed);
assert.equal(parsedVerdict.status, 'CLEAR');
assert.deepEqual(parsedVerdict.originReturns, ['P2-P38']);

const log = parseCommitLog([
  '8a60b29 2026-12-26 Advance current research to P2-P41 with the purpose-bound use-permission gate',
  'dae4b60 2026-11-21 P2-P39: confront person-wide inference with direct psychological and philosophical rivals',
  'not a log line',
].join('\n'));
assert.deepEqual(log.map(step => step.id), ['8a60b29', 'dae4b60']);
assert.equal(log[0].date, '2026-12-26');

// 12. Standing guard on the live research head: it must not be in localization drift.
const live = assessOriginDrift(parseResearchHead(
  readFileSync(new URL('../research/current.md', import.meta.url), 'utf8'),
));
assert.notEqual(live.status, 'LOCALIZATION-DRIFT');
assert.equal(live.stepCount >= 5, true);
assert.equal(live.originReturns.includes('P2-P38'), true);
console.log(`origin-drift gate: research head status ${live.status} (`
  + `${live.stepCount} steps, origin returns: ${live.originReturns.join(', ')}, `
  + `max localized run ${live.maxLocalizedRun.length} ${live.maxLocalizedRun.from}..${live.maxLocalizedRun.to})`);

// 13. A drift written into the live-head shape is still caught by the same rule.
const liveText = readFileSync(new URL('../research/current.md', import.meta.url), 'utf8');
const nextNumber = Math.max(...parseResearchHead(liveText).map(step => Number(step.id.slice(4)))) + 1;
const nextId = `P2-P${nextNumber}`;
const headWithDrift = parseResearchHead(
  liveText.replace('## P2-P41 — Purpose-bound use permission after receipt',
    `## ${nextId} — Another purpose-bound use-permission gate\n\n`
    + 'Another correction receipt use-permission field.\n\n'
    + '## P2-P41 — Purpose-bound use permission after receipt'),
);
assert.equal(assessOriginDrift(headWithDrift).status, 'LOCALIZATION-DRIFT');

console.log('origin-drift gate controls passed');
