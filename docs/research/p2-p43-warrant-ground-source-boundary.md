# NOMOS-0.885 P2-P43 — The cross-event ground's source boundary for the person-wide warrant

**Date:** 2026-12-29. **Status:** pre-registered gate question and synthetic controls. No new source was acquired; the *L'Étranger* anchor reuses the P2-P42 structure coding of already-read passages; no claim of legal, psychological or literary truth.

## Question

The [P2-P42 act-to-person warrant gate](p2-p42-nq1-act-to-person-warrant-gate.md) records `person-wide-warrant-recorded` when a recorded warrant has `person-wide` scope, names the claim's predicate, and cites at least one observation from an event other than the act's setting. Its own limits leave "whether the authority is competent, the predicate well-formed, the grounds sufficient or the consequence legitimate" as a separate review. One part of that limit was not asked: P2-P42's ground carries only an `event` and a `locator`, so the gate cannot tell a cross-event observation made by an independent source from a restatement by the party that asserts the claim.

The [founding anchor](../origin.md) chain runs situated event → local interpretation → **cross-event linkage** → person model → institutional authority → consequence. If the only bridge across events is the asserting party's own record, the cross-event linkage is the same voice speaking in a second setting, not a link between two observations. The question for this round is:

> when a recorded person-wide warrant rests on a cross-event ground, does that ground come from a source other than the party asserting the claim, or only from the claimant's own records?

This is a boundary of the *ground*. It is not a finding that an independently sourced ground makes the claim true, and not a finding that a self-supplied ground is false.

## The gate

The gate is deterministic and offline; it reads one reader-coded record and calls no model. It runs the [P2-P42 gate](p2-p42-nq1-act-to-person-warrant-gate.md) unchanged on the same record for the base warrant reading, then reads two added fields:

- record-level `claimant` — the party asserting the person-wide claim (nonempty string, reader-coded);
- each `warrant.grounds` item gains `source` — the authority or actor that supplied the observation record (nonempty string, reader-coded).

A ground is **cross-event** when its `event` differs from `act.setting`. A cross-event ground is **independent** when its `source` differs from `claimant`. That is a string comparison on the trimmed identifier — a bookkeeping rule, not a finding of factual independence. Same-setting grounds are never counted as carrying the person-wide claim, even when their `source` differs from the claimant.

The gate reports the P2-P42 fields and two more:

| field | values |
|---|---|
| `normAsserted`, `warrant`, `groundEvents` | as P2-P42 (unchanged) |
| `independentEvents` | `null` unless the P2-P42 `warrant` is `observed`; otherwise the number of distinct cross-event `event` identifiers that have at least one ground whose `source` differs from `claimant` |
| `groundSource` | `null` unless `warrant` is `observed`; otherwise `self-supplied` when `independentEvents` is 0, `independent` when it is positive |
| `status` | `act-relative-only`, `person-wide-unwarranted`, `person-wide-self-supplied-grounds` or `person-wide-warrant-recorded` |

The `status` field is evaluated in this order: no person-wide claim → `act-relative-only`; P2-P42 warrant not `observed` → `person-wide-unwarranted`; P2-P42 warrant `observed` with every cross-event ground sourced only by the claimant → `person-wide-self-supplied-grounds`; P2-P42 warrant `observed` with at least one independent cross-event event → `person-wide-warrant-recorded`. The `warrant` field keeps the P2-P42 value (`observed`) in both latter cases, so the two readings stay separable.

| status | meaning |
|---|---|
| `act-relative-only` | as P2-P42: the record stops at a judgment of the act in its setting. No person-wide claim is recorded; a norm may still be stated. |
| `person-wide-unwarranted` | as P2-P42: no recorded person-wide warrant reaches the claim (`unobserved`, `norm-asserted`, `scope-mismatch`, `predicate-mismatch` or `same-setting-only`). The source boundary is not reached. |
| `person-wide-self-supplied-grounds` | the P2-P42 warrant reading is `observed` — scope, predicate and a cross-event ground are recorded — but every cross-event ground names only the claimant as its source. The cross-event linkage rests on the asserting party's own records. |
| `person-wide-warrant-recorded` | the P2-P42 warrant reading is `observed` and at least one cross-event event carries a ground whose `source` differs from the claimant. Whether that source is competent, independent in fact, or sufficient is a separate review. |

Boundary validation: every P2-P42 rule applies unchanged. In addition, a missing, blank or non-string `claimant` raises `TypeError`, and every supplied warrant ground must carry a nonblank string `source` (a ground without `source`, a blank `source` or a non-string `source` raises `TypeError`), including when the P2-P42 warrant reading is not `observed`.

## What the gate does not establish

- that `claimant` and `source` strings name real, distinct institutions, or that a differently named source is independent in fact — a claimant can repeat its own account under another label, and an independent source can repeat the claimant's;
- that a `self-supplied` cross-event ground is false or worthless: a party's own record of another event can be accurate, and institutional procedure may admit it;
- that a person-wide predicate is well-formed, measurable, true or may lawfully ground a consequence;
- that the warrant's authority is competent — P2-P42's remaining limits stay open;
- that a person-wide claim actually moved a deciding body — the trial text does not document the jurors' reasons (P2-P24).

## Pre-registered synthetic controls and the result that would refute the gate

These outcomes are fixed before the implementation commit. If any control yields another status or field value, the gate is wrong and is corrected in a recorded commit rather than relabelled.

Baseline record: a fictional act in setting `wake`; an act-relative judgment that the act failed a duty of that setting; a person-wide claim that the subject is `a person without human feeling`; `claimant: 'prosecution'`; a warrant template with `scope: 'person-wide'`, the same predicate, and grounds of the shape `{ event, locator, source }`. All names and events are synthetic.

1. no person-wide claim and no norm → `normAsserted: false`, `warrant: null`, `groundEvents: null`, `independentEvents: null`, `groundSource: null`, `status: 'act-relative-only'`.
2. no person-wide claim, norm present → the same fields with `normAsserted: true`.
3. person-wide claim, no warrant record, no norm → `warrant: 'unobserved'`, `groundEvents: null`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`.
4. person-wide claim, no warrant record, norm present → `warrant: 'norm-asserted'`, `status: 'person-wide-unwarranted'`.
5. warrant with `scope: 'act-relative'` → `warrant: 'scope-mismatch'`, `groundEvents: 2`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`.
6. warrant naming a different predicate than the claim → `warrant: 'predicate-mismatch'`, `groundEvents: 2`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`.
7. warrant whose grounds all name `wake`, one of them sourced by a non-claimant → `warrant: 'same-setting-only'`, `groundEvents: 1`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'` (the source rule never counts a same-setting ground).
8. observed warrant citing `wake` (source `prosecution`) and `work` (source `employer record`) → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 1`, `groundSource: 'independent'`, `status: 'person-wide-warrant-recorded'`.
9. observed warrant citing `wake` (source `hearing witness`) and `work` (source `prosecution`) — the cross-event ground is self-supplied → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 0`, `groundSource: 'self-supplied'`, `status: 'person-wide-self-supplied-grounds'`.
10. observed warrant with grounds `wake` (`prosecution`), `work` (`prosecution`), `work` (`employer record`), `work` (`employer record`) → distinct events `wake` and `work`; cross-event event `work` has an independent source → `groundEvents: 2`, `independentEvents: 1`, `groundSource: 'independent'`, `status: 'person-wide-warrant-recorded'`.
11. boundary validation: a P2-P42 boundary error still raises `TypeError` (warrant without a claim, blank field, non-array or empty `grounds`, ground without `event` or `locator`, unknown `scope`, non-object record); in addition a missing, blank or non-string `claimant`, a ground without `source`, a blank `source`, or a non-string `source` raises `TypeError`.
12. a norm record present alongside an observed independent warrant does not change the reading → `normAsserted: true`, `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 1`, `groundSource: 'independent'`, `status: 'person-wide-warrant-recorded'`; a norm alongside an observed self-supplied warrant keeps `status: 'person-wide-self-supplied-grounds'` with `normAsserted: true`.

Refuting result: a control that produces another status or field value; `person-wide-warrant-recorded` when every cross-event ground is sourced only by the claimant; `person-wide-self-supplied-grounds` when a cross-event ground has a source other than the claimant; a same-setting ground counted as independent; an `independentEvents` count that counts grounds rather than distinct cross-event events; or a record accepted without `claimant` or a ground's `source`.

## Literary anchor: the *L'Étranger* trial as already read

This reuses the P2-P42 structure coding of passages the repository has already read ([P2-P24 origin check](p2-p24-origin-check.md), II.III [128]–[130] and II.IV [140]–[144]; [0.867](../../spec/affective-relevance-867.md); [P2-P39](p2-p39-person-inference-strong-rivals.md)), not a new reading and not a transcription.

- `act`: the wake conduct already recorded in P2-P24 — not seeing tears, the coffee, the son's answers about his mother. (Pérez's paired answers delimit the observation: not seeing tears does not imply seeing their absence.)
- `actJudgment`: the conduct is judged against a son's ritual duty in that setting.
- `norm`: the prosecutor publicly supplies the son's duty to refuse after the caretaker's invitation is reported (P2-P24).
- `personClaim`: the prosecution's closing portrait of the defendant as a person of a certain kind, stated in a separate adjudication of the killing (0.867).
- `claimant`: the prosecution, which asserts the closing portrait.
- `warrant`: none recorded.

Fixed expectation: `normAsserted: true`, `warrant: 'norm-asserted'`, `groundEvents: null`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`. The source boundary is not reached: with no warrant recorded there is no cross-event ground to source, and the P2-P43 reading leaves the P2-P42 trial reading unchanged. The gate does not decide whether the prosecution's premise was itself just, whether mourning duties bind, or what the jurors concluded.

## Result — 2026-12-29

The gate is implemented in [tools/p2P43WarrantGroundProvenance.mjs](../../tools/p2P43WarrantGroundProvenance.mjs) and its [synthetic controls](../../tests/test_p2P43WarrantGroundProvenance.mjs) cover the twelve pre-registered cases above; all twelve returned the fixed outcome on the first run and no refuting result appeared. The *L'Étranger* anchor returned `normAsserted: true`, `warrant: 'norm-asserted'`, `groundEvents: null`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`, as fixed before the run.

The gate has no `ci.yml` step and the workflow stays unchanged. The CI-listed [P2-P32 decision-authority entry point](../../tests/test_p2P32DecisionAuthority.mjs) now imports the P2-P43 test file alongside the P2-P42 file. Full local run: 64/64 Node test files pass (63 existing plus this one) and `PYTHONPATH=src python -m unittest discover -s tests` ran 129 tests OK.

CLI run on two synthetic records that differ only in the `work` ground's `source` (both would read `person-wide-warrant-recorded` under P2-P42 alone):

```text
warrant ground source gate · self-supplied record
status: person-wide-self-supplied-grounds
warrant: observed
norm asserted: false
ground events: 2
independent events: 0
ground source: self-supplied
```

```text
warrant ground source gate · independent record
status: person-wide-warrant-recorded
warrant: observed
norm asserted: false
ground events: 2
independent events: 1
ground source: independent
```

The source field is the only new input, and it is reader-coded. That the named source is real, competent, independent in fact or sufficient stays open, and the research head does not advance beyond NOMOS-0.885.

## Boundary-hardening addendum — 2026-12-30

### Whitespace-padded identifiers (pre-registered before the correction)

The pre-registered boundary validation rejects a blank identifier, but the first implementation returned a padded string unchanged. `claimant: 'prosecution'` beside a ground with `source: 'prosecution '` therefore read as an independent source, and `setting: 'wake'` beside `event: 'wake '` read as a cross-event ground. The fixed expectation is that leading and trailing whitespace is trimmed from every reader-coded identifier in the P2-P42 gate and in this gate before it is compared, so a padded copy of an identifier reads the same as the unpadded copy:

1. `claimant: '  prosecution '` with `grounds` of `wake` sourced by `hearing witness` and ` work ` sourced by `prosecution ` → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 0`, `groundSource: 'self-supplied'`, `status: 'person-wide-self-supplied-grounds'`.
2. `act.setting: ' wake '` with grounds ` wake ` sourced by `prosecution` and `work` sourced by ` employer record ` → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 1`, `groundSource: 'independent'`, `status: 'person-wide-warrant-recorded'`.
3. In the P2-P42 gate, `act.setting: '  wake\t'` with a `person-wide` warrant whose predicate is padded and whose only ground names ` wake ` → `warrant: 'same-setting-only'`, `groundEvents: 1`, `status: 'person-wide-unwarranted'`; padded `work` grounds still collapse to one distinct event (`groundEvents: 2` with `wake`, `work`, `work`).
4. A whitespace-only identifier is still rejected with `TypeError` in both gates.

Refuting result: a padded identifier that still reads as a distinct identifier (a padded self-supplied source counted independent, a padded same-setting event counted cross-event, a padded predicate read as a predicate mismatch), or a blank identifier accepted.

Result — 2026-12-30: all four controls returned the fixed readings on the first run and no refuting result appeared; whitespace-only identifiers still raise `TypeError`. The trim is implemented in `requireText` in both [the P2-P42 gate](../../tools/nq1ActToPersonWarrantGate.mjs) and [this gate](../../tools/p2P43WarrantGroundProvenance.mjs). Full local run after the change: 64/64 Node test files pass and `PYTHONPATH=src python -m unittest discover -s tests` ran 129 tests OK.

## Cross-lab note links (knowledge_query --lab NOMOS, 2026-12-30)

`node tools/knowledge_query.mjs --lab NOMOS` returned 16 NOMOS-tagged study notes (7 within the 800-token cap) and `--ledger` carried no NOMOS row. These notes are pointers, not authority (AGENTS.md claim boundary). The ones closest to this gate's boundary:

- Saltzer & Schroeder (1975), *The Protection of Information in Computer Systems* (note `442ef561-cf92-8183-a1de-ed1f8663a755`) — the note records its link to the NOMOS P2-P40/P2-P41 authorize/prescript structure and purpose-bound use permission; the same least-privilege reading bounds a reader-coded `source`, which is not verified as independent.
- Anderson (2001), *Why Information Security is Hard — An Economic Perspective* (note `442ef561-cf92-8176-ac72-e4d600e161c1`) — the note records NOMOS authority-responsibility allocation; its incentive reading is why `groundSource: 'independent'` stays a string comparison, not a finding about stakes or independence in fact.
- Baggio et al. (2016), *Explaining Success and Failure in the Commons: The Configural Nature of Ostrom's Institutional Design Principles* (note `442ef561-cf92-8189-bae6-f9770fbdf5a6`) — the note records Ostrom's design principles as configural ("no panacea"); one independent cross-event event is a recorded boundary, not a sufficient condition for a person-wide claim.

## NOMOS-0.886 addendum — occurrence identity in the source boundary (2026-12-31)

The gate now reads optional `act.occurrence` and `warrant.grounds[].occurrence` (see [P2-P44](p2-p44-event-boundary-invariance.md)). A ground is cross-event when its resolved occurrence differs from the act's resolved occurrence, and `independentEvents` counts distinct cross-occurrence occurrences with at least one non-claimant source; a sub-scene label of the act's own occurrence is never counted, whatever its source. Records without `occurrence` keep the original label-only reading. The layer separation (`groundScenes`, `groundOccurrences`, `subSceneSplits`, `boundaryBasis`) and the invariance check live in [tools/nomosFiveLayerInterface.mjs](../../tools/nomosFiveLayerInterface.mjs).
