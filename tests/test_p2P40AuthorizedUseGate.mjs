import assert from 'node:assert/strict';
import { auditDecisionRecordPair } from '../tools/p2P31DecisionRecordPair.mjs';

// Synthetic controls for the P2-P40 authorized-use gate. Passing does NOT certify
// a real correction, a real receipt, or causal reliance.
const before = {
  caseId: 'fictional-gate', authority: 'A', question: 'eligibility',
  role: 'decision', date: '2025-01-01', actId: 'old-decision',
  outcome: 'denied', locator: 'old-record',
  reasons: [{ id: 'old-basis', locator: 'old-reason', evidence: ['retracted'] }],
};
const after = {
  ...before, date: '2025-03-01', actId: 'new-decision', locator: 'new-record',
  reasons: [{ id: 'new-basis', locator: 'new-reason', evidence: ['derived'] }],
};
const correction = {
  locator: 'authenticated correction', date: '2025-02-01', correctedVersion: 'v2',
  withdrawnSources: ['retracted'],
};
const sources = { derived: ['retracted'], independent: [], retracted: [] };
const receipt = { locator: 'recipient confirmation', date: '2025-02-15', version: 'v2' };
const run = (overrides = {}) => auditDecisionRecordPair({
  before, after, correction, sources, ...overrides,
});

// 1. Dated correction, receipt before the decision, later reason still cites a withdrawn ancestor.
const postReceipt = run({ receipt });
assert.equal(postReceipt.status, 'separate-decisions');
assert.deepEqual(postReceipt.comparison.correctedUseGate, {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'unobserved', status: 'post-receipt-citation',
});
assert.deepEqual(postReceipt.comparison.afterProvenance['new-basis'], {
  withdrawnSources: ['retracted'], unresolvedSources: [],
});

// 2. No receipt: the same citation cannot exclude transmission failure.
const unobserved = run();
assert.deepEqual(unobserved.comparison.correctedUseGate, {
  correctionDate: 'before', receipt: 'unobserved', withdrawnAncestorCited: true,
  usePermission: null, status: 'receipt-unestablished',
});
assert.deepEqual(unobserved.comparison.afterProvenance['new-basis'].withdrawnSources, ['retracted']);

// 3-4. Receipt on the decision date or after it does not establish prior receipt.
assert.deepEqual(run({ receipt: { ...receipt, date: '2025-03-01' } }).comparison.correctedUseGate, {
  correctionDate: 'before', receipt: 'same-day', withdrawnAncestorCited: true,
  usePermission: null, status: 'receipt-unestablished',
});
assert.deepEqual(run({ receipt: { ...receipt, date: '2025-03-05' } }).comparison.correctedUseGate, {
  correctionDate: 'before', receipt: 'after', withdrawnAncestorCited: true,
  usePermission: null, status: 'receipt-unestablished',
});

// 5. A receipt of another version is not receipt of the corrected version.
assert.deepEqual(run({ receipt: { ...receipt, version: 'v1' } }).comparison.correctedUseGate, {
  correctionDate: 'before', receipt: 'version-mismatch', withdrawnAncestorCited: true,
  usePermission: null, status: 'receipt-unestablished',
});

// 6. Independent grounds: no withdrawn ancestor is cited, with or without a receipt.
const cleanAfter = {
  ...after, reasons: [{ id: 'new-basis', locator: 'new-reason', evidence: ['independent'] }],
};
for (const extra of [{}, { receipt }]) {
  const clean = run({ after: cleanAfter, ...extra });
  assert.equal(clean.comparison.correctedUseGate.withdrawnAncestorCited, false);
  assert.equal(clean.comparison.correctedUseGate.status, 'no-withdrawn-citation');
}

// 7-8. A correction that postdates the later decision, or shares its date, cannot ground an
// anachronistic withdrawn-source trace.
const late = run({ correction: { ...correction, date: '2025-04-01' } });
assert.equal(late.comparison.afterProvenance, null);
assert.deepEqual(late.comparison.correctedUseGate, {
  correctionDate: 'after', receipt: 'unobserved', withdrawnAncestorCited: null,
  usePermission: null, status: 'correction-after-decision',
});
const sameDay = run({ correction: { ...correction, date: '2025-03-01' } });
assert.equal(sameDay.comparison.afterProvenance, null);
assert.deepEqual(sameDay.comparison.correctedUseGate, {
  correctionDate: 'same-day', receipt: 'unobserved', withdrawnAncestorCited: null,
  usePermission: null, status: 'correction-order-unresolved',
});

// 9. A receipt of the corrected version cannot predate the correction act.
assert.throws(() => run({ receipt: { ...receipt, date: '2025-01-15' } }), RangeError);

// 10. Boundary validation: correction date, corrected version and receipt fields are required.
assert.throws(() => run({ correction: { ...correction, date: undefined } }), TypeError);
assert.throws(() => run({ correction: { ...correction, date: '2025-02-30' } }), RangeError);
assert.throws(() => run({ correction: { ...correction, correctedVersion: '' } }), TypeError);
assert.throws(() => run({ receipt: { ...receipt, version: undefined } }), TypeError);
assert.throws(() => run({ receipt: { ...receipt, locator: ' ' } }), TypeError);
assert.throws(() => auditDecisionRecordPair({ before, after, receipt }), TypeError);

// The gate is reached only after the P2-P31 decision-pair checks.
assert.deepEqual(auditDecisionRecordPair({ before, after: { ...after, role: 'notice' }, correction }), {
  status: 'no-later-decision', comparison: null,
});
assert.deepEqual(auditDecisionRecordPair({ before, after: { ...after, authority: 'B' }, correction }), {
  status: 'scope-mismatch', comparison: null,
});

console.log('P2-P40: dated correction and recipient receipt gate controls passed');
