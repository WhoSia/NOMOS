# NOMOS-0.886 — Event Boundary Invariance & the Five-Layer Attribution Interface

**Full title:** Occurrence Identity, Sub-Scene Segmentation, Source Provenance & the Primitive Question of When a Split Scene Counts as a Second Situation

**Formal status:** PROMOTED 2026-12-31 from main@0a34b44; the [Primary canonical Notion](https://app.notion.com/p/3fcef561cf9281579127e9084ecbc6b9) (0.885 record) remains as predecessor while the 0.886 official page is linked from the Current State Capsule; the versioning policy is [docs/VERSIONING_POLICY.md](../docs/VERSIONING_POLICY.md) and the research gate is [P2-P44](../docs/research/p2-p44-event-boundary-invariance.md).

## What changed from 0.885

NOMOS-0.885 (P2-P42/P2-P43) reads one opaque `event` label per warrant ground: a ground is cross-event when its label differs from `act.setting`, and `independentEvents` counts distinct cross-event labels that carry a non-claimant source. The label says nothing about whether two labels describe sub-scenes of one underlying occurrence or two genuinely distinct occurrences. On one recorded funeral event — same content, same source, same occurrence — splitting one scene into two sub-scene labels flips P2-P43 from `person-wide-unwarranted` to `person-wide-warrant-recorded` with `independentEvents: 1`. The pre-fix reproduction is recorded in the P2-P44 file.

NOMOS-0.886 adds the Layer 2 boundary provenance contract and the explicit five-layer attribution interface.

## The five layers

| Layer | Korean | English | Recorded in |
| --- | --- | --- | --- |
| 1 | 물리적·사회적 사건 | raw occurrence | `act.occurrence`, `act.setting`, `warrant.grounds[].occurrence` |
| 2 | 사건의 분절과 경계 설정 | boundary / episode identity | scene labels, occurrence groups, sub-scene splits |
| 3 | 규범적 행위 해석 | normative act interpretation | `actJudgment`, `norm` |
| 4 | 인물 전체 귀속 | person-wide attribution | `personClaim`, `warrant`, `claimant` → P2-P43 reading |
| 5 | 제도적 판단·결과 | institutional judgment and consequence | not evaluated by the interface (`not-evaluated-downstream`) |

The interface lives in [tools/nomosFiveLayerInterface.mjs](../tools/nomosFiveLayerInterface.mjs) and exports `NOMOS_FIVE_LAYERS`, `readBoundaryLayer`, `readFiveLayerRecord` and `assessBoundaryInvariance`. Layer 5 is always reported as not evaluated: the gate never outputs a person's merit, guilt, blame, risk or an institutional winner.

## Boundary provenance contract

- `act.occurrence` — optional nonblank string naming the underlying occurrence of the act setting. When omitted, the act's `setting` label is used.
- `warrant.grounds[].occurrence` — optional nonblank string naming the underlying occurrence the scene belongs to. When omitted, the ground's `event` label is used.
- Both gates trim identifiers; a blank, non-string or missing-when-referenced occurrence raises `TypeError`.
- P2-P42 compares the ground's resolved occurrence with the act's resolved occurrence for the cross-event decision and counts distinct resolved occurrences in `groundEvents`.
- P2-P43 counts distinct **cross-occurrence occurrences** carrying at least one non-claimant source in `independentEvents`.
- Records without `occurrence` keep their legacy label-only reading (backward compatible).

`readBoundaryLayer` reports the separation the gate alone cannot show: `groundScenes` (distinct scene labels), `groundOccurrences` (distinct occurrence identities), `subSceneSplits` (scene labels that add no distinct occurrence), `sameUnderlyingOccurrenceGroups`, `sameOccurrenceScenes`, `crossOccurrenceScenes`, `occurrenceProvenance` and `boundaryBasis` (`occurrence-recorded`, `partial-occurrence-recorded`, `scene-label-fallback`, `no-grounds`).

`assessBoundaryInvariance(record)` coarsens each recorded occurrence group to one scene label and re-runs the P2-P43 gate. It returns `invariant: true` when the reading is unchanged, `false` with the differing keys otherwise, and `null` when the boundary basis is not `occurrence-recorded` (there is no recorded group to coarsen).

## What NOMOS-0.886 does not establish

- that a recorded `occurrence` string names a real occurrence, or that two scenes really share one occurrence — it is reader-coded like `claimant` and `source`;
- that an `occurrence-recorded` boundary is correct or a `scene-label-fallback` boundary is wrong — the interface only reports the basis;
- that a person-wide predicate is true, well-formed, measurable or may lawfully ground a consequence;
- that the five-layer interface is a psychological or legal model of institutional decision-making — it is a typed reading contract for the audit gates;
- any empirical effect of segmentation grain on real observers; Zacks et al. (2007) p. 278 is a literature contact, not a premise of the gate.

## Predecessor attribution

NOMOS-0.109A (Domain Individuation, Mourning-Cluster Merge & Cross-Issue Reach Ledger) and NOMOS-0.639 (Domain Individuation, Role Boundaries & Transport Eligibility) already state that over-segmentation and over-merging are forbidden and that shared person, institution or vocabulary does not merge evidentiary domains. The conceptual principle is not new; 0.886 records the concrete condition under which the P2-P43 implementation failed to guarantee it.

## Next proposed version (proposal only, not opened)

NOMOS-0.887 — Segmentation Invariance Enforcement & Adversarial Boundary Suite. Pass criteria are fixed in [docs/VERSIONING_POLICY.md](../docs/VERSIONING_POLICY.md) §5 and [docs/versioning_policy.json](../docs/versioning_policy.json).
