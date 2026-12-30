# NOMOS-0.886 P2-P44 — Event-boundary invariance and the five-layer attribution interface

**Date:** 2026-12-31. **Status:** pre-registered gate question, reproduced pre-fix counterexample, synthetic controls. No new empirical sample was collected; the *L'Étranger* anchor is unchanged from P2-P42/P2-P43; no claim of legal, psychological or literary truth.

## Question

P2-P42 and P2-P43 read an opaque `event` label for each warrant ground. P2-P42 treats a ground as cross-event when its `event` string differs from `act.setting`; P2-P43 counts the distinct cross-event `event` strings that carry at least one non-claimant `source`. Nothing in the record says whether two scene labels describe one underlying occurrence (a sub-scene split) or two genuinely distinct occurrences.

The question for this round is:

> when the same recorded observation — the same content, the same source and the same underlying occurrence — is split into two sub-scene labels, does the P2-P43 reading change?

And if it does, what structural interface separates the **distinct situational episode count** from the **sub-scene split count** without an ad-hoc patch?

## Attribution — what is not new

The over-segmentation and over-merging problem is not a NOMOS discovery. **NOMOS-0.109A** (*Domain Individuation, Mourning-Cluster Merge & Cross-Issue Reach Ledger*) already separates trace plurality from domain plurality and asks whether the wake and the following day belong to one mourning-affective cluster. **NOMOS-0.639** (*Domain Individuation, Role Boundaries & Transport Eligibility*) already forbids making settings the same evidentiary domain, or genuinely distinct roles the same role, merely because they share a person, an institution or a vocabulary.

This round claims only a concrete condition under which the latest P2-P43 implementation fails to guarantee that earlier principle: a segmentation refinement that leaves the recorded occurrence, content and source unchanged can flip `person-wide-unwarranted` to `person-wide-warrant-recorded`. The finding is an implementation–theory link, not a new philosophical principle.

## Literature contact — Zacks et al. (2007), p. 278

Zacks, Speer, Swallow, Braver & Reynolds (2007), *Event Perception: A Mind–Brain Perspective*, *Psychological Bulletin* 133(2):273–293, DOI 10.1037/0033-2909.133.2.273. The Drive original is held in `10_PAPERS — Canonical Literature Commons` (file `1DbEbs6ixUl5FyfsBzkADZq-rHm4jK74d`, 562,202 bytes, md5 `1ac768ce5ab375f34fee0aa867e04b3d`; Notion study note `444ef561-cf92-819f-acd5-fc3da5462c86`).

p. 278 (PDF page 6, printed page footer `278 ZACKS, SPEER, SWALLOW, BRAVER, AND REYNOLDS`) reports Newtson (1973): observers asked to segment activity into fine-grained events were more likely to draw conclusions about actors' permanent traits and were more confident in their judgments; the association was supported in one subsequent study (Wilder, 1978b) but not in another (Wilder, 1978a), and Lassiter (1988) reported a likability difference for fine-grained versus coarse-grained unitization. The mixed replication is part of the source. The paper is a contact for the question — whether attribution rides on the grain at which an observer segments an activity — not evidence about courts, long biographical records or legal legitimacy.

## Pre-fix reproduction against main@0a34b44

The two records below share one synthetic funeral record: same act and setting (`wake`), same act judgment, same person-wide claim, same recorded warrant, same claimant (`prosecution`), same ground content, same source (`funeral witness`), and the recorded occurrence identity `wake-2014`. Only the scene label differs: one ground vs two grounds whose `event` labels are `wake` and `wake-coffee-subscene` while both carry `occurrence: 'wake-2014'`. A third record cites a genuinely distinct occurrence (`work`, occurrence `work-1998`, source `employer record`).

`node` run against `tools/p2P43WarrantGroundProvenance.mjs` at `0a34b44` (pre-fix), before any change:

| input coding | `warrant` | `groundEvents` | `independentEvents` | `groundSource` | `status` |
| --- | --- | --- | --- | --- | --- |
| one scene `wake`, occurrence `wake-2014` | `same-setting-only` | 1 | null | null | `person-wide-unwarranted` |
| two sub-scenes `wake`, `wake-coffee-subscene`, both occurrence `wake-2014`, same source | `observed` | 2 | 1 | `independent` | `person-wide-warrant-recorded` |
| distinct occurrence `work`, occurrence `work-1998`, source `employer record` | `observed` | 2 | 1 | `independent` | `person-wide-warrant-recorded` |

The pre-fix code never reads the `occurrence` field. The two rows that share one underlying occurrence return different statuses, and the split row is indistinguishable from the genuinely distinct occurrence row. This is the analytic counterexample stated in the research record; the run above is the live reproduction on the actual code.

The last row is a correct reading of a genuinely distinct occurrence. The defect is only in the second row: a sub-scene split of the act's own occurrence is counted as a cross-event ground.

## The structural change — Layer 2 occurrence identity

The five-layer attribution chain [NOMOS-0.886 specification](../../spec/event-boundary-invariance-886.md):

1. **물리적·사회적 사건 (raw occurrence)** — the physical or social occurrence a record refers to.
2. **사건의 분절과 경계 설정 (boundary/episode identity)** — the reader's scene labels and the occurrence group they belong to.
3. **규범적 행위 해석 (normative act interpretation)** — act judgment and any norm supplied inside the hearing.
4. **인물 전체 귀속 (person-wide attribution)** — the person-wide claim and recorded warrant reading.
5. **제도적 판단·결과 (institutional judgment and consequence)** — never computed by the gate; recorded as downstream-unobserved.

Layer 2 gets an explicit provenance field instead of an implicit string convention:

- `act.occurrence` — optional nonblank string naming the underlying occurrence of the act setting (resolved to `act.setting` when omitted);
- each `warrant.grounds[]` item accepts optional `occurrence` — a nonblank string naming the underlying occurrence the scene belongs to (resolved to the ground's `event` label when omitted).

The P2-P42 gate compares the ground's resolved occurrence with the act's resolved occurrence to decide whether a ground is cross-event, and counts distinct resolved occurrences in `groundEvents`. The P2-P43 gate counts distinct **cross-occurrence occurrences** that carry at least one non-claimant source in `independentEvents`. Records that omit `occurrence` resolve to the old labels and keep the old readings unchanged (backward compatibility).

`tools/nomosFiveLayerInterface.mjs` exposes the layers and the separation the gate alone cannot show: `groundScenes` (distinct scene labels), `groundOccurrences` (distinct occurrence identities), `subSceneSplits` (scene labels that add no distinct occurrence), `sameUnderlyingOccurrenceGroups`, `boundaryBasis` (`occurrence-recorded`, `partial-occurrence-recorded`, `scene-label-fallback` or `no-grounds`), and `assessBoundaryInvariance(record)`, which re-runs the gate on a coarsened variant that collapses each occurrence group to one scene label and reports whether the readings agree.

## Pre-registered controls and the result that would refute the gate

Fixed before the implementation commit: synthetic records whose names and events are all fictional.

1. Single scene with `occurrence` equal to the act's occurrence → `warrant: 'same-setting-only'`, `groundEvents: 1`, `independentEvents: null`, `groundSource: null`, `status: 'person-wide-unwarranted'`.
2. The same record split into two sub-scene labels sharing the act's occurrence and the same source → the same reading as control 1. A different status is the counterexample.
3. A ground with a genuinely distinct occurrence and a non-claimant source → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 1`, `groundSource: 'independent'`, `status: 'person-wide-warrant-recorded'`.
4. A sub-scene split of the act's occurrence where one sub-scene names a non-claimant source → still `same-setting-only` / `person-wide-unwarranted`: source independence cannot manufacture a cross-occurrence link.
5. A distinct occurrence whose only source is the claimant → `warrant: 'observed'`, `groundEvents: 2`, `independentEvents: 0`, `groundSource: 'self-supplied'`, `status: 'person-wide-self-supplied-grounds'`.
6. Three sub-scene labels of one cross-occurrence occurrence, two with an independent source → `groundEvents: 2` (act occurrence and the cross occurrence), `independentEvents: 1`, not 3 or 2.
7. A record without any `occurrence` field reads exactly as before (legacy label-only boundary): existing P2-P42/P2-P43 controls and all 64 Node test files and 129 Python tests pass unchanged.
8. Boundary validation: a non-string or blank `act.occurrence` or `ground.occurrence` raises `TypeError` in both gates.
9. Five-layer interface: for the split record, layer 2 reports `groundScenes: 2`, `groundOccurrences: 1`, `subSceneSplits: 1`, `boundaryBasis: 'occurrence-recorded'`; layer 5 is `evaluated: false`, `status: 'not-evaluated-downstream'`.
10. `assessBoundaryInvariance` returns `invariant: true` for the split record and for the distinct-occurrence record; on the pre-fix code the same call returns `invariant: false` for the split record.
11. Repeated refinement (splitting each scene into further sub-scenes with the same occurrence) and coarsening leave `status`, `warrant`, `groundEvents`, `independentEvents` and `groundSource` unchanged.

Refuting result: a sub-scene split that carries the same occurrence identity returning a different status; a genuinely distinct occurrence collapsing into the act's occurrence; a no-occurrence record changing its legacy reading; or an occurrence field accepted when blank, non-string or padded in a way that creates a new identifier.

## What the gate does not establish

- that a recorded `occurrence` string names a real occurrence or that two scene labels really belong to one occurrence — it is reader-coded, like `claimant` and `source`;
- that an `occurrence-recorded` boundary is correct, or that a `scene-label-fallback` boundary is wrong: it only reports which basis the record supplies;
- that a person-wide predicate is well-formed, measurable, true or may lawfully ground a consequence;
- that the five-layer interface is a psychological or legal model of how institutions actually decide — it is a typed reading contract for the audit gates;
- any effect of segmentation grain on real observers (Zacks et al. p. 278 is a contact, not a premise of the gate).

## Result — 2026-12-31

Pre-fix failure: the new [P2-P44 test](../../tests/test_p2P44EventBoundaryInvariance.mjs) run against the `0a34b44` gate files with the new interface module returned `rc=1` at the second control — the split record read `warrant: observed`, `groundEvents: 2`, `independentEvents: 1`, `groundSource: independent`, `status: person-wide-warrant-recorded` where the single-scene record read `same-setting-only` / `groundEvents: 1` / `person-wide-unwarranted`.

After the change: the gate files [tools/nq1ActToPersonWarrantGate.mjs](../../tools/nq1ActToPersonWarrantGate.mjs) and [tools/p2P43WarrantGroundProvenance.mjs](../../tools/p2P43WarrantGroundProvenance.mjs) resolve the optional `occurrence` identity; [tools/nomosFiveLayerInterface.mjs](../../tools/nomosFiveLayerInterface.mjs) exposes the five layers, the Layer 2 counts and `assessBoundaryInvariance`; the [P2-P44 test](../../tests/test_p2P44EventBoundaryInvariance.mjs) is imported from the CI-listed [P2-P32 entry point](../../tests/test_p2P32DecisionAuthority.mjs). The eleven pre-registered controls returned their fixed outcomes: the split scene reads the same as the single scene, the genuinely distinct occurrence is still recorded, the legacy no-occurrence split keeps the old reading and reports `boundaryBasis: scene-label-fallback`, and `assessBoundaryInvariance` returns `true` for occurrence-recorded records and `null` for the label-only fallback. Full local suite: **65/65 Node test files pass** (64 existing plus this one) and `PYTHONPATH=src python -m unittest discover -s tests` ran **129 tests OK**. The origin-drift gate reports `WATCH` with P2-P44 as an origin return; the P2-P40..P2-P41 localized window is unchanged.

The research head advances to **NOMOS-0.886** under [docs/VERSIONING_POLICY.md](../../docs/VERSIONING_POLICY.md); the formal specification is [spec/event-boundary-invariance-886.md](../../spec/event-boundary-invariance-886.md). NOMOS-0.887 is the next proposed gate (segmentation invariance enforcement and adversarial boundary suite).
