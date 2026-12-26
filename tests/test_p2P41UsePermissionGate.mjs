import assert from 'node:assert/strict';
import { auditDecisionRecordPair } from '../tools/p2P31DecisionRecordPair.mjs';

// Synthetic controls for the P2-P41 purpose-bound use-permission gate. Passing
// does NOT certify a legal permission, a real correction or causal reliance.
const before = {
  caseId: 'fictional-permission', authority: 'A', question: 'eligibility',
  role: 'decision', date: '2025-01-01', actId: 'old-decision',
  outcome: 'denied', locator: 'old-record',
  reasons: [{ id: 'old-basis', locator: 'old-reason', evidence: ['retracted'] }],
};
const after = {
  ...before, date: '2025-03-01', actId: 'new-decision', locator: 'new-record',
  statedPurpose: 'eligibility screening',
  reasons: [{ id: 'new-basis', locator: 'new-reason', evidence: ['derived'] }],
};
const correction = {
  locator: 'authenticated correction', date: '2025-02-01', correctedVersion: 'v2',
  withdrawnSources: ['retracted'],
};
const sources = { derived: ['retracted'], independent: [], retracted: [] };
const receipt = { locator: 'recipient confirmation', date: '2025-02-15', version: 'v2' };
const permission = {
  locator: 'recorded permission', authority: 'screening rule',
  purpose: 'eligibility screening', sources: ['retracted'], effectiveFrom: '2025-01-15',
};
const gate = (overrides = {}) => auditDecisionRecordPair({
  before, after, correction, sources, receipt, ...overrides,
}).comparison.correctedUseGate;

// 1. No permission record: the P2-P40 post-receipt reading is unchanged.
assert.deepEqual(gate(), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'unobserved', status: 'post-receipt-citation',
});

// 2. A recorded permission in force before the decision, for the stated purpose,
// covering the cited withdrawn source: lawful narrow reuse is on record.
assert.deepEqual(gate({ usePermission: permission }), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'observed', status: 'permitted-use-recorded',
});

// 3-5. Purpose and source mismatches keep the post-receipt reading.
for (const [change, state] of [
  [{ purpose: 'debt collection' }, 'purpose-mismatch'],
  [{ sources: ['other'] }, 'source-mismatch'],
]) {
  assert.deepEqual(gate({ usePermission: { ...permission, ...change } }), {
    correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
    usePermission: state, status: 'post-receipt-citation',
  });
}
assert.deepEqual(gate({ after: { ...after, statedPurpose: undefined }, usePermission: permission }), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'purpose-unstated', status: 'post-receipt-citation',
});

// 6. Two withdrawn sources cited, one covered: partial coverage is not authorization.
const twoSources = { derived: ['retracted'], derived2: ['retracted2'], retracted: [], retracted2: [] };
const twoCited = {
  correction: { ...correction, withdrawnSources: ['retracted', 'retracted2'] },
  sources: twoSources,
  after: {
    ...after,
    reasons: [{ id: 'new-basis', locator: 'new-reason', evidence: ['derived', 'derived2'] }],
  },
};
assert.deepEqual(gate({ ...twoCited, usePermission: { ...permission, sources: ['retracted'] } }), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'partial-coverage', status: 'post-receipt-citation',
});
assert.equal(
  gate({ ...twoCited, usePermission: { ...permission, sources: ['retracted', 'retracted2'] } }).status,
  'permitted-use-recorded',
);

// 7-8. A permission not yet effective, or sharing the decision date, cannot cover the use.
assert.deepEqual(gate({ usePermission: { ...permission, effectiveFrom: '2025-04-01' } }), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'not-yet-effective', status: 'post-receipt-citation',
});
assert.deepEqual(gate({ usePermission: { ...permission, effectiveFrom: '2025-03-01' } }), {
  correctionDate: 'before', receipt: 'before', withdrawnAncestorCited: true,
  usePermission: 'effective-order-unresolved', status: 'post-receipt-citation',
});

// 9. No withdrawn citation: a permission record is not read.
const clean = gate({
  after: { ...after, reasons: [{ id: 'new-basis', locator: 'new-reason', evidence: ['independent'] }] },
  usePermission: permission,
});
assert.equal(clean.status, 'no-withdrawn-citation');
assert.equal(clean.usePermission, null);

// 10. A permission record does not substitute for a receipt.
const noReceipt = gate({ receipt: null, usePermission: permission });
assert.deepEqual(noReceipt, {
  correctionDate: 'before', receipt: 'unobserved', withdrawnAncestorCited: true,
  usePermission: null, status: 'receipt-unestablished',
});

// 11. Boundary validation: the permission requires a correction record and every field.
assert.throws(() => auditDecisionRecordPair({
  before, after, sources, usePermission: permission,
}), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, locator: ' ' } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, authority: undefined } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, purpose: '' } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, sources: [] } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, sources: [' '] } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, effectiveFrom: '2025-1-5' } }), TypeError);
assert.throws(() => gate({ usePermission: { ...permission, effectiveFrom: '2025-02-30' } }), RangeError);
assert.throws(() => gate({ after: { ...after, statedPurpose: 42 }, usePermission: permission }), TypeError);

// 12. Correction postdating or sharing the decision date stays outside the gate.
assert.deepEqual(gate({
  correction: { ...correction, date: '2025-04-01' },
  receipt: { ...receipt, date: '2025-04-05' },
  usePermission: permission,
}), {
  correctionDate: 'after', receipt: 'after', withdrawnAncestorCited: null,
  usePermission: null, status: 'correction-after-decision',
});
assert.deepEqual(gate({
  correction: { ...correction, date: '2025-03-01' },
  receipt: { ...receipt, date: '2025-03-01' },
  usePermission: permission,
}), {
  correctionDate: 'same-day', receipt: 'same-day', withdrawnAncestorCited: null,
  usePermission: null, status: 'correction-order-unresolved',
});

// The permission gate is reached only after the P2-P31 decision-pair checks.
assert.deepEqual(auditDecisionRecordPair({
  before, after: { ...after, role: 'notice' }, correction, sources, receipt, usePermission: permission,
}), { status: 'no-later-decision', comparison: null });

console.log('P2-P41: purpose-bound use-permission gate controls passed');
