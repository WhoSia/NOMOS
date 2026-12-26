# NOMOS-0.885 P2-P42 — NQ-1 return: the act-relative to person-wide warrant gate

**Date:** 2026-12-26. **Status:** pre-registered gate question and synthetic controls. No new source was acquired; the literary anchor is a structure coding of already-read passages; no claim of legal, psychological or literary truth.

## Question

The [origin-drift gate review](../origin-drift-gate.md) recorded that P2-P40 and P2-P41 stayed inside `record-afterlife` without returning to the founding question, and put one question first (NQ-1):

> which exact transition turns an act-relative judgment (what Meursault did, in that setting) into a person-wide warrant (what kind of person he is, what must be concluded about him)?

The [founding anchor](../origin.md) names the chain **situated event → local interpretation → cross-event linkage → person model → institutional authority → consequence** and calls the recurring failure a silent change in the type of claim:

- an event becomes evidence about a person without a bridge;
- a local reason becomes a global character;
- a policy-conditioned outcome becomes an intrinsic trait.

[P2-P38](p2-p38-philosophical-professionalism-and-person-judgment.md) and [P2-P39](p2-p39-person-inference-strong-rivals.md) returned to the origin in prose and left the transition as a close reading to be done. [P2-P24's origin check](p2-p24-origin-check.md) recorded the *L'Étranger* trial detail that matters most here: for the café, **the prosecutor publicly supplies the son's duty to refuse after the caretaker's invitation is reported**. [0.867](../../spec/affective-relevance-867.md) and [0.882](../../spec/situated-refusal-882.md) already separate observed conduct, private affect, a task-relative judgment of an act and a person-wide essence claim. What no gate in this repository reads is a record that claims the transition from the second to the fourth of those: an act-relative judgment, an optional norm, an optional person-wide claim, and the warrant offered for crossing between them.

## The gate

The gate is deterministic and offline; it reads one reader-coded record and calls no model. It never judges whether a person-wide claim is true, and a recorded warrant is not a certificate that the claim is warranted in law or in fact.

A record carries:

- `act` — `locator`, `setting` (the episode in which the conduct occurred) and `conduct` (what was observed);
- `actJudgment` — `locator` and `predicate` (what may be concluded about that act in its setting);
- optional `norm` (or `null`) — `locator`, `authority` and `expectation`: the normative expectation invoked to turn the conduct into a judgment;
- optional `personClaim` (or `null`) — `locator` and `predicate`: the claim about what kind of person the subject is, or what must be concluded about the person;
- optional `warrant` (or `null`) — `locator`, `authority`, `scope` (`act-relative` or `person-wide`), `predicate`, and `grounds` (a non-empty list of `{event, locator}` observations cited for the person-wide classification).

Every field is required once its parent record is supplied. A warrant without a person-wide claim, an empty `grounds` list, a ground without an event or locator, an unknown `scope`, or a blank identifier is rejected at the boundary.

The gate reports typed facts and a reading:

| field | values |
|---|---|
| `normAsserted` | `true` when a norm record is present; otherwise `false` |
| `warrant` | `null` when no person-wide claim was recorded; otherwise `unobserved`, `norm-asserted`, `scope-mismatch`, `predicate-mismatch`, `same-setting-only` or `observed` |
| `groundEvents` | the number of distinct `event` identifiers in the warrant's grounds; `null` when no warrant was supplied |
| `status` | `act-relative-only`, `person-wide-unwarranted` or `person-wide-warrant-recorded` |

`warrant` is evaluated in this order: no person-wide claim → `null` and status `act-relative-only`; a claim but no warrant record → `norm-asserted` when a norm record is present, `unobserved` otherwise; a warrant whose `scope` is `act-relative` → `scope-mismatch`; a warrant whose `predicate` differs from the claim's predicate → `predicate-mismatch`; a warrant all of whose grounds name the act's own setting → `same-setting-only`; otherwise `observed`. Only `observed` gives the status `person-wide-warrant-recorded`; every other claim state gives `person-wide-unwarranted`.

| status | meaning |
|---|---|
| `act-relative-only` | the record stops at a judgment of the act in its setting. No person-wide claim is recorded; a norm may still be stated. |
| `person-wide-unwarranted` | a person-wide claim is recorded, but no recorded person-wide warrant reaches it. The `warrant` field names the nearest state: no warrant (`unobserved`), a norm supplied in the hearing (`norm-asserted`), an act-relative warrant (`scope-mismatch`), a warrant for another predicate (`predicate-mismatch`), or grounds confined to the act's setting (`same-setting-only`). |
| `person-wide-warrant-recorded` | a recorded warrant with person-wide scope names the claim's predicate and cites at least one observation from an event other than the act's setting. Whether the authority is competent, the predicate well-formed, the grounds sufficient or the consequence legitimate is a separate review. |

## What the gate does not establish

- that the recorded `authority` exists, is competent to classify the person, or is independent of the party asserting the claim — `locator`, `authority`, `predicate` and `grounds` are reader-coded;
- that the person-wide predicate is well-formed, measurable or true, or that it may lawfully ground a consequence;
- that the conduct occurred as coded, or that the norm was validly supplied rather than asserted by an interested party;
- that a person-wide claim actually moved a deciding body — the trial text in *L'Étranger* represents how the prosecution argues and the defense counters; it does not document the jurors' reasons (P2-P24);
- that an `observed` warrant is sufficient: counting cross-event grounds is a boundary of the founding chain, not a theory of person inference.

## Pre-registered synthetic controls and the result that would refute the gate

These outcomes are fixed before the implementation commit. If any control yields another status or field value, the gate is wrong and is corrected in a recorded commit rather than relabelled.

Baseline record: a fictional act in setting `wake`; an act-relative judgment that the act failed a duty of that setting; a person-wide claim that the subject is `a person without human feeling`; a warrant template with `scope: 'person-wide'`, the same predicate and grounds citing `wake` and `work`. All names and events are synthetic.

1. no person-wide claim and no norm → `status: 'act-relative-only'`, `warrant: null`, `groundEvents: null`, `normAsserted: false`.
2. no person-wide claim, norm present → `status: 'act-relative-only'`, `warrant: null`, `normAsserted: true`.
3. person-wide claim, no warrant record, no norm → `warrant: 'unobserved'`, `status: 'person-wide-unwarranted'`, `groundEvents: null`.
4. person-wide claim, no warrant record, norm present → `warrant: 'norm-asserted'`, `status: 'person-wide-unwarranted'`.
5. warrant with `scope: 'act-relative'` → `warrant: 'scope-mismatch'`, `status: 'person-wide-unwarranted'`.
6. warrant naming a different predicate than the claim → `warrant: 'predicate-mismatch'`, `status: 'person-wide-unwarranted'`.
7. warrant whose grounds all name the act's setting (two different locators, both in `wake`) → `warrant: 'same-setting-only'`, `status: 'person-wide-unwarranted'`, `groundEvents: 1`.
8. warrant whose grounds cite the act's setting and a second event → `warrant: 'observed'`, `status: 'person-wide-warrant-recorded'`, `groundEvents: 2`.
9. warrant whose grounds cite only an event other than the act's setting → `warrant: 'observed'`, `status: 'person-wide-warrant-recorded'`, `groundEvents: 1`.
10. warrant grounds repeating one event identifier → counted once (`groundEvents: 2` for `wake`, `work`, `work`) and still `observed`.
11. boundary validation: a warrant without a person-wide claim, a missing or blank field, a non-array or empty `grounds`, a ground without a non-empty `event` or `locator`, an unknown `scope`, or a non-object record → `TypeError`.
12. a norm record present alongside the observed warrant does not change the warrant reading → `warrant: 'observed'`, `status: 'person-wide-warrant-recorded'`, `normAsserted: true`.

Refuting result: a control that produces another status, `warrant`, `groundEvents` or `normAsserted` value; `person-wide-warrant-recorded` from a warrant whose scope is act-relative, whose predicate differs, or whose grounds stay inside the act's setting; `person-wide-unwarranted` from an observed warrant; or a warrant accepted without a person-wide claim.

## Literary anchor: the *L'Étranger* trial as already read

This is a structure coding of passages the repository has already read ([P2-P24 origin check](p2-p24-origin-check.md), II.III [128]–[130] and II.IV [140]–[144]; [0.867](../../spec/affective-relevance-867.md); [P2-P39](p2-p39-person-inference-strong-rivals.md)), not a new reading and not a transcription.

- `act`: the wake conduct already recorded in P2-P24 — not seeing tears, the coffee, the son's answers about his mother. (Pérez's paired answers delimit the observation: not seeing tears does not imply seeing their absence.)
- `actJudgment`: the conduct is judged against a son's ritual duty in that setting.
- `norm`: the prosecutor publicly supplies the son's duty to refuse after the caretaker's invitation is reported (P2-P24).
- `personClaim`: the prosecution's closing portrait of the defendant as a person of a certain kind, stated in a separate adjudication of the killing (0.867: "retrospective prosecution uses wake/funeral practices to make a global character portrait in a separate adjudication").
- `warrant`: none recorded.

Fixed expectation: `normAsserted: true`, `warrant: 'norm-asserted'`, `groundEvents: null`, `status: 'person-wide-unwarranted'`. The gate names the transition the passage represents: a norm supplied inside the hearing turns an act-relative judgment toward a person-wide claim, and no recorded person-wide warrant carries it. The gate does not decide whether the prosecution's premise was itself just, whether mourning duties bind, or what the jurors concluded.
