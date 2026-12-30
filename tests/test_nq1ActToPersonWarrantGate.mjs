import assert from 'node:assert/strict';
import { assessActToPersonWarrant } from '../tools/nq1ActToPersonWarrantGate.mjs';

// Synthetic controls for the NQ-1 act-to-person warrant gate. Passing does NOT certify
// that a recorded warrant is sufficient, lawful or true; it only reports one reading.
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
const warrant = {
  locator: 'synthetic recorded warrant p5', authority: 'synthetic review standard',
  scope: 'person-wide', predicate: 'a person without human feeling',
  grounds: [
    { event: 'wake', locator: 'synthetic act record p1' },
    { event: 'work', locator: 'synthetic office record p7' },
  ],
};
const base = { act, actJudgment, norm: null, personClaim: null, warrant: null };
const gate = (overrides = {}) => assessActToPersonWarrant({ ...base, ...overrides });

// 1-2. No person-wide claim: the record stops at an act-relative judgment, with or without a norm.
assert.deepEqual(gate(), {
  normAsserted: false, warrant: null, groundEvents: null, status: 'act-relative-only',
});
assert.deepEqual(gate({ norm }), {
  normAsserted: true, warrant: null, groundEvents: null, status: 'act-relative-only',
});

// 3-4. A person-wide claim without a warrant: unobserved, or a supplied norm is named.
assert.deepEqual(gate({ personClaim }), {
  normAsserted: false, warrant: 'unobserved', groundEvents: null, status: 'person-wide-unwarranted',
});
assert.deepEqual(gate({ personClaim, norm }), {
  normAsserted: true, warrant: 'norm-asserted', groundEvents: null, status: 'person-wide-unwarranted',
});

// 5-6. A warrant that is act-relative in scope, or names another predicate, does not reach the claim.
assert.deepEqual(gate({ personClaim, warrant: { ...warrant, scope: 'act-relative' } }), {
  normAsserted: false, warrant: 'scope-mismatch', groundEvents: 2, status: 'person-wide-unwarranted',
});
assert.deepEqual(gate({ personClaim, warrant: { ...warrant, predicate: 'a careless driver' } }), {
  normAsserted: false, warrant: 'predicate-mismatch', groundEvents: 2, status: 'person-wide-unwarranted',
});

// 7. Grounds confined to the act's own setting stay inside the episode.
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    grounds: [
      { event: 'wake', locator: 'synthetic act record p1' },
      { event: 'wake', locator: 'synthetic second wake record p2' },
    ],
  },
}), {
  normAsserted: false, warrant: 'same-setting-only', groundEvents: 1, status: 'person-wide-unwarranted',
});

// 8-10. A person-wide warrant citing an event outside the act's setting is recorded.
assert.deepEqual(gate({ personClaim, warrant }), {
  normAsserted: false, warrant: 'observed', groundEvents: 2, status: 'person-wide-warrant-recorded',
});
assert.deepEqual(gate({
  personClaim,
  warrant: { ...warrant, grounds: [{ event: 'work', locator: 'synthetic office record p7' }] },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 1, status: 'person-wide-warrant-recorded',
});
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    grounds: [
      { event: 'wake', locator: 'synthetic act record p1' },
      { event: 'work', locator: 'synthetic office record p7' },
      { event: 'work', locator: 'synthetic office record p8' },
    ],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2, status: 'person-wide-warrant-recorded',
});

// 11. Boundary validation: a warrant needs a claim, and every supplied field is checked.
assert.throws(() => gate({ warrant }), TypeError);
assert.throws(() => gate({ act: { ...act, setting: ' ' }, personClaim }), TypeError);
assert.throws(() => gate({ act: { ...act, locator: 42 }, personClaim }), TypeError);
assert.throws(() => gate({ actJudgment: { ...actJudgment, predicate: '' }, personClaim }), TypeError);
assert.throws(() => gate({ norm: { ...norm, authority: '' } }), TypeError);
assert.throws(() => gate({ norm: { ...norm, locator: undefined } }), TypeError);
assert.throws(() => gate({ personClaim: { locator: 'only a locator' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, scope: 'person' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, authority: '' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [] } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: 'wake' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [{ event: 'wake' }] } }), TypeError);
assert.throws(() => assessActToPersonWarrant(null), TypeError);
assert.throws(() => assessActToPersonWarrant([]), TypeError);

// 12. A norm record beside an observed warrant does not change the warrant reading.
assert.deepEqual(gate({ personClaim, norm, warrant }), {
  normAsserted: true, warrant: 'observed', groundEvents: 2, status: 'person-wide-warrant-recorded',
});

// 13. Whitespace boundary control: padded copies of an identifier are trimmed before
// comparison, so a padded same-setting event stays inside the setting and padded copies
// of one event count once.
assert.deepEqual(gate({
  act: { ...act, setting: '  wake\t' },
  personClaim: { ...personClaim, predicate: ' a person without human feeling ' },
  warrant: {
    ...warrant,
    predicate: 'a person without human feeling ',
    grounds: [{ event: ' wake ', locator: 'synthetic act record p1' }],
  },
}), {
  normAsserted: false, warrant: 'same-setting-only', groundEvents: 1, status: 'person-wide-unwarranted',
});
assert.deepEqual(gate({
  personClaim,
  warrant: {
    ...warrant,
    predicate: '  a person without human feeling  ',
    grounds: [
      { event: 'wake ', locator: 'synthetic act record p1' },
      { event: ' work ', locator: 'synthetic office record p7' },
      { event: 'work', locator: 'synthetic office record p8' },
    ],
  },
}), {
  normAsserted: false, warrant: 'observed', groundEvents: 2, status: 'person-wide-warrant-recorded',
});
assert.throws(() => gate({ personClaim: { ...personClaim, predicate: '   ' } }), TypeError);
assert.throws(() => gate({ personClaim, warrant: { ...warrant, grounds: [{ event: ' \t ', locator: 'x' }] } }), TypeError);

// Literary anchor: the L'Étranger trial as already read (P2-P24 origin check; 0.867),
// coded as a structure check, not a new reading and not a transcript of jurors' reasons.
const strangerTrial = {
  act: {
    locator: "Camus, L'Étranger II.III [128]-[130], as recorded in the P2-P24 origin check",
    setting: 'the wake of the mother',
    conduct: 'wake conduct that departed from the ritual expectation (no visible tears; the coffee)',
  },
  actJudgment: {
    locator: 'P2-P24 origin check: the conduct judged against a son\'s duty in that setting',
    predicate: 'failed a son\'s mourning duty at the wake',
  },
  norm: {
    locator: "P2-P24 origin check: the prosecutor supplies the son's duty after the caretaker's invitation is reported",
    authority: 'prosecution, supplied inside the hearing',
    expectation: "a son refuses the caretaker's coffee at his mother's wake",
  },
  personClaim: {
    locator: 'P2-P24 origin check and 0.867: the prosecution\'s closing portrait in the separate adjudication of the killing',
    predicate: 'a global character portrait of the kind the prosecution describes',
  },
  warrant: null,
};
assert.deepEqual(assessActToPersonWarrant(strangerTrial), {
  normAsserted: true, warrant: 'norm-asserted', groundEvents: null, status: 'person-wide-unwarranted',
});

console.log('NQ-1: act-to-person warrant gate controls passed (12 synthetic controls + whitespace control + literary anchor)');
