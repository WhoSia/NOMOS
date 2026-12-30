import assert from 'node:assert/strict';
import { assessWarrantGroundProvenance } from '../tools/p2P43WarrantGroundProvenance.mjs';

// Synthetic controls for the P2-P43 cross-event ground source boundary. Passing does NOT
// certify that an independently sourced ground is true, sufficient or lawful; it only
// reports whether the cross-event ground comes from a source other than the claimant.
const act = {
  locator: 'synthetic act record p1', setting: 'wake',
  conduct: 'departed from the expected display of grief',
};
const actJudgment = {
  locator: 'synthetic act judgment p1', predicate: 'failed the duty of a son at the wake',
};
const norm = {
  locator: 'synthetic norm statement p2', authority: 'party supplying the expectation in the hearing',
  expectation: 'a son refuses the coffee offered at the wake',
};
const personClaim = {
  locator: 'synthetic closing speech p4', predicate: 'a person without human feeling',
};
const ground = (event, source) => ({
  event, locator: `synthetic ${event} record for ${source}`, source,
});
const warrant = {
  locator: 'synthetic recorded warrant p5', authority: 'synthetic review standard',
  scope: 'person-wide', predicate: 'a person without human feeling',
  grounds: [ground('wake', 'prosecution'), ground('work', 'employer record')],
};
const base = {
  act, actJudgment, norm: null, personClaim: null, warrant: null, claimant: 'prosecution',
};
const gate = (overrides = {}) => assessWarrantGroundProvenance({ ...base, ...overrides });

// 1-2. No person-wide claim: the record stops at an act-relative judgment, with or without a norm.
assert.deepEqual(gate(), {
  normAsserted: false, warrant: null, groundEvents: null,
  independentEvents: null, groundSource: null, status: 'act-relative-only',
});
assert.deepEqual(gate({ norm }), {
  normAsserted: true, warrant: null, groundEvents: null,
  independentEvents: null, groundSource: null, status: 'act-relative-only',
});

// 3-4. A person-wide claim without a warrant: unobserved, or a supplied norm is named.
assert.deepEqual(gate({ personClaim }), {
  normAsserted: false, warrant: 'unobserved', groundEvents: null,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});
assert.deepEqual(gate({ personClaim, norm }), {
  normAsserted: true, warrant: 'norm-asserted', groundEvents: null,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});

// 5-6. A warrant that is act-relative in scope, or names another predicate, does not reach the claim.
assert.deepEqual(gate({ personClaim, warrant: { ...warrant, scope: 'act-relative' } }), {
  normAsserted: false, warrant: 'scope-mismatch', groundEvents: 2,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});
assert.deepEqual(gate({ personClaim, warrant: { ...warrant, predicate: 'a careless driver' } }), {
  normAsserted: false, warrant: 'predicate-mismatch', groundEvents: 2,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});

// 7. A same-setting ground never counts as independent, even when its source is not the claimant.
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    grounds: [ground('wake', 'prosecution'), ground('wake', 'hearing witness')],
  },
}), {
  normAsserted: false, warrant: 'same-setting-only', groundEvents: 1,
  independentEvents: null, groundSource: null, status: 'person-wide-unwarranted',
});

// 8. An observed warrant with a cross-event ground from another source is recorded.
assert.deepEqual(gate({ personClaim, warrant }), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});

// 9. An observed warrant whose only cross-event ground is self-supplied stops at the source boundary.
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    grounds: [ground('wake', 'hearing witness'), ground('work', 'prosecution')],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 0, groundSource: 'self-supplied', status: 'person-wide-self-supplied-grounds',
});

// 10. Repeated grounds on one event count once, and one independent source among them suffices.
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    grounds: [
      ground('wake', 'prosecution'), ground('work', 'prosecution'),
      ground('work', 'employer record'), ground('work', 'employer record'),
    ],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});

// 11. Boundary validation: P2-P42 rules still apply, and claimant and every ground source are checked.
assert.throws(() => gate({ warrant }), TypeError);
assert.throws(() => gate({ act: { ...act, setting: ' ' }, personClaim }), TypeError);
assert.throws(() => gate({ actJudgment: { ...actJudgment, predicate: '' }, personClaim }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, scope: 'person' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [] } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [{ event: 'work', locator: 'x' }] } }), TypeError);
assert.throws(() => gate({ claimant: undefined }), TypeError); // no claimant
assert.throws(() => gate({ personClaim, warrant, claimant: undefined }), TypeError);
assert.throws(() => gate({ claimant: '', personClaim }), TypeError);
assert.throws(() => gate({ claimant: 7, personClaim }), TypeError);
assert.throws(() => gate({
  personClaim,
  warrant: { ...warrant, grounds: [{ ...ground('work', 'employer record'), source: ' ' }] },
}), TypeError);
assert.throws(() => gate({
  personClaim,
  warrant: { ...warrant, grounds: [{ ...ground('work', 'employer record'), source: 42 }] },
}), TypeError);
assert.throws(() => gate({
  personClaim,
  warrant: { ...warrant, scope: 'act-relative', grounds: [{ event: 'work', locator: 'x' }] },
}), TypeError);
assert.throws(() => assessWarrantGroundProvenance(null), TypeError);
assert.throws(() => assessWarrantGroundProvenance([]), TypeError);

// 12. A norm beside an observed warrant does not change the warrant or source reading.
assert.deepEqual(gate({ personClaim, norm, warrant }), {
  normAsserted: true, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});
assert.deepEqual(gate({
  personClaim,
  norm,
  warrant: { ...warrant, grounds: [ground('wake', 'hearing witness'), ground('work', 'prosecution')] },
}), {
  normAsserted: true, warrant: 'observed', groundEvents: 2,
  independentEvents: 0, groundSource: 'self-supplied', status: 'person-wide-self-supplied-grounds',
});

// 13. Whitespace boundary control: padded claimant, source, setting and event identifiers
// are trimmed before comparison, so padding cannot turn a self-supplied ground into an
// independent one or a same-setting event into a cross-event one.
assert.deepEqual(gate({
  claimant: '  prosecution ',
  personClaim,
  warrant: {
    ...warrant,
    grounds: [ground('wake', 'hearing witness'), ground(' work ', 'prosecution ')],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 0, groundSource: 'self-supplied', status: 'person-wide-self-supplied-grounds',
});
assert.deepEqual(gate({
  claimant: 'prosecution ',
  act: { ...act, setting: ' wake ' },
  personClaim,
  warrant: {
    ...warrant,
    grounds: [ground(' wake ', 'prosecution'), ground('work', ' employer record ')],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2,
  independentEvents: 1, groundSource: 'independent', status: 'person-wide-warrant-recorded',
});
assert.throws(() => gate({ claimant: '  ', personClaim }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [{ event: 'work', locator: 'x', source: '\t' }] } }), TypeError);

// Literary anchor: the L'Étranger trial as already read (P2-P24 origin check; 0.867; P2-P42),
// coded as a structure check, not a new reading and not a transcript of jurors' reasons.
const strangerTrial = {
  act: {
    locator: "Camus, L'Étranger II.III [128]-[130], as recorded in the P2-P24 origin check",
    setting: 'the wake of the mother',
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

console.log('P2-P43: warrant ground source boundary controls passed (12 synthetic controls + whitespace control + literary anchor)');
