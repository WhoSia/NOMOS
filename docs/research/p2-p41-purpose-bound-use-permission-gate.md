# NOMOS-0.885 P2-P41 — Purpose-bound use permission after a corrected-record receipt

**Date:** 2026-12-26. **Status:** pre-registered gate question and synthetic controls. No new source was acquired; no held case satisfies the gate; no claim of legal permission, actual reliance, outcome change or independent validation.

## Question

The [current research](../../research/current.md) asks what would establish authorized use of corrected evidence in an identified receiving decision. The [P2-P40 authorized-use gate](p2-p40-authorized-use-gate.md) reports `post-receipt-citation` when the correction precedes the later decision, the recipient receipt of the corrected version precedes the decision, and a later stated reason still traces to a withdrawn ancestor. Its own recorded limits say that purpose-bound use permission is not modelled, so a lawful, purpose-limited use of a retained record is indistinguishable from stale reuse at this layer.

The [P2-P37 evidence-boundary control](p2-p37-evidence-boundaries.md) states: "Retention with a purpose-limited authorized use is not stale misuse." The [0.885 specification](../../spec/purpose-bound-record-afterlives-885.md) puts the same separation in its P0 question: "A retained record can be lawfully available to some authorized users for some purposes." Its rival control A is *permitted narrow reuse*. The doctrine already recorded there is recipient- and purpose-specific: California Penal Code 11105(p) varies disclosure by recipient and purpose, and the California DOJ relief materials separate disclosure authority, consideration authority and decision authority ([P0-R2](../../spec/purpose-bound-record-afterlives-885.md)). Those are held doctrinal anchors, not evidence that any particular recipient had a permission record.

What the existing gate lacks is a field for all four things a permission claim needs: the record that states the permission, the purpose it covers, the sources it covers, and the date it took effect against the later decision. Without them the checker cannot report whether a `post-receipt-citation` reading is the only recorded reading or sits beside an authorization for that use.

## The gate

The pair still enters only after the unchanged [P2-P31 decision-record entry point](../../tools/p2P31DecisionRecordPair.mjs) returns `separate-decisions`, and the new field is read only in the branch where the unchanged P2-P40 gate would return `post-receipt-citation`: correction before the decision, receipt of the corrected version before the decision, and at least one later reason tracing to a withdrawn ancestor.

An optional use-permission record carries:

- `locator` — where the permission is recorded;
- `authority` — the norm or actor that grants it;
- `purpose` — the single purpose for which the retained record may be used;
- `sources` — the non-empty list of source identifiers the permission covers;
- `effectiveFrom` — the date the permission takes effect, YYYY-MM-DD.

The later decision record may carry `statedPurpose`: the reader-coded purpose for which that decision states it used the record. A permission record without a correction record, and any missing or malformed permission field or `statedPurpose` value, is rejected at the boundary.

The gate reports typed facts and a reading; it never emits a truth verdict:

| field | values |
|---|---|
| `usePermission` | `null` when the gate did not reach a post-receipt citation; otherwise `unobserved`, `effective-order-unresolved`, `not-yet-effective`, `purpose-unstated`, `purpose-mismatch`, `source-mismatch`, `partial-coverage` or `observed` |
| `status` | the five P2-P40 statuses, plus `permitted-use-recorded` (below) |

`usePermission` is evaluated in this order: no record → `unobserved`; `effectiveFrom` after the later decision → `not-yet-effective`; `effectiveFrom` on the decision date → `effective-order-unresolved`; no `statedPurpose` on the later decision → `purpose-unstated`; a different `purpose` → `purpose-mismatch`; none of the cited withdrawn sources covered → `source-mismatch`; some but not all → `partial-coverage`; all cited withdrawn sources covered → `observed`.

| status | meaning |
|---|---|
| `correction-after-decision`, `correction-order-unresolved`, `no-withdrawn-citation`, `post-receipt-citation`, `receipt-unestablished` | unchanged from [P2-P40](p2-p40-authorized-use-gate.md); a permission record does not substitute for a receipt and does not reorder correction or receipt against the decision |
| `permitted-use-recorded` | the P2-P40 `post-receipt-citation` branch holds and a recorded permission in force before the decision covers the stated purpose and every cited withdrawn source. Whether that permission actually authorizes the use in law is a separate determination. |

## What the gate does not establish

- that the recorded permission is legally sufficient for the use, or that its stated scope is the correct reading of the authority it cites — `locator`, `authority`, `purpose`, `sources` and `effectiveFrom` are reader-coded;
- that the correction, receipt or permission is authentic beyond the reader's coding;
- that the recipient actually relied on the cited source — a citation is a tracked dependency, not causal reliance (P2-P24);
- that the outcome changed for the person, or that the corrected version rather than the retained historical record was what the decision used;
- that one stated purpose captures a decision with several uses — a record with several purposes is coded as separate runs.

## Pre-registered synthetic controls and the result that would refute the gate

These outcomes are fixed before the implementation commit. If any control yields another status or `usePermission` value, the gate is wrong and is corrected in a recorded commit rather than relabelled.

Baseline pair: a synthetic earlier decision on 2025-01-01 and a later decision on 2025-03-01 on `eligibility screening`; a correction dated 2025-02-01 with version `v2` that withdraws `retracted`; a receipt of `v2` dated 2025-02-15; a later reason citing `derived`, which derives from `retracted`. A permission template is dated 2025-01-15 and covers `retracted` for `eligibility screening`.

1. no permission record → `usePermission: 'unobserved'`, status stays `post-receipt-citation`.
2. permission effective before the decision, purpose equals the stated purpose, cited withdrawn source covered → `usePermission: 'observed'`, status `permitted-use-recorded`.
3. permission purpose differs from the stated purpose → `usePermission: 'purpose-mismatch'`, status `post-receipt-citation`.
4. the later decision carries no `statedPurpose` → `usePermission: 'purpose-unstated'`, status `post-receipt-citation`.
5. permission covers none of the cited withdrawn sources → `usePermission: 'source-mismatch'`, status `post-receipt-citation`.
6. later reasons cite two withdrawn sources and the permission covers only one → `usePermission: 'partial-coverage'`, status `post-receipt-citation`.
7. permission `effectiveFrom` after the decision → `usePermission: 'not-yet-effective'`, status `post-receipt-citation`.
8. permission `effectiveFrom` on the decision date → `usePermission: 'effective-order-unresolved'`, status `post-receipt-citation`.
9. later reason cites only independent grounds, permission supplied → status `no-withdrawn-citation`, `usePermission: null`.
10. no receipt, permission supplied → status `receipt-unestablished`, `usePermission: null`.
11. permission without a correction, a missing permission field, an empty `sources` list or a non-string `statedPurpose` → `TypeError`; an invalid `effectiveFrom` calendar date → `RangeError`.
12. correction dated after or on the decision date, permission supplied → status `correction-after-decision` or `correction-order-unresolved`, `usePermission: null`.

Refuting result: a control that produces another status or `usePermission` value; `permitted-use-recorded` from a permission whose purpose differs, whose effective date is not before the decision, or that leaves a cited withdrawn source uncovered; a non-null `usePermission` where receipt or correction order is not established; or a receipt requirement that a permission record can satisfy.

## Real held anchors: none enters the gate

These are structure checks of already-held records, not new observations. No observation, receipt or permission record is invented.

- *Patrick*: reported denial 2023-05-01; reported upstream correction in May 2023 with no authenticated date or corrected version; no recorded receipt to the lender and no later same-lender decision. The pair ends at `no-later-decision` before the gate is reached.
- *Ibrahim*: the 2014-01-14 court correction order and the 2014-04-14 visa refusal differ in deciding authority and question → `scope-mismatch`; compliance was filed 2014-04-15. No recipient-version record pairs with a later same-scope decision.
- *Fikre*: May 2016 notice ends at `no-later-decision` / `unresolved-authority`; no individual operative decision or receipt is held.
- *Cortez*: the dealer's June 3 readback is not a proven post-correction decision; the source correction before it is unestablished.
- *Federal Water*: the orders are agency acts in a different procedural posture; no recipient-version record is held.

For every held anchor the missing bridge is the same as under P2-P40, and the purpose of any later use is not coded because no later decision by the same authority on the same question is held. The doctrinal anchors (FRE 609(c), California Penal Code 11105(p), 1203.425) state recipient- and purpose-specific authority in general terms; they do not supply a permission record tied to a particular retained source, recipient and decision.

## Result — 2026-12-26

The gate is implemented in the [P2-P24 reason-transition checker](../../tools/p2P24ReasonTransition.mjs) and reached through the unchanged [P2-P31 decision-record entry point](../../tools/p2P31DecisionRecordPair.mjs). `correctedUseGate` now carries `usePermission`, and the post-receipt branch reports `permitted-use-recorded` only when the recorded permission is in force before the decision, matches the decision's `statedPurpose`, and covers every cited withdrawn source. [Synthetic controls](../../tests/test_p2P41UsePermissionGate.mjs) cover the twelve pre-registered cases above; all twelve returned the fixed outcome and no refuting result appeared. The P2-P24, P2-P31 and P2-P40 regression expectations were extended with the new `usePermission` field; their fixed statuses are unchanged, and without a permission record the P2-P40 controls still report `post-receipt-citation` with `usePermission: 'unobserved'`.

The workflow's explicit `node tests/...` list still omits the P2-P39, P2-P40 and P2-P41 files, and the connected GitHub credential cannot push workflow edits. The CI-listed [P2-P32 entry point](../../tests/test_p2P32DecisionAuthority.mjs) now imports and runs those three files, following the existing 0.878→0.879→0.880 import-chain pattern, so the new controls execute inside CI without a workflow change. A workflow patch that lists the three files as their own steps stays pending.

### Recorded limits

- `permitted-use-recorded` reports a recorded permission, not a legal holding: whether the cited authority vests in the deciding actor, how its scope reads and whether the use was lawful remain provenance- and law-review duties.
- `effectiveFrom` is a reader-coded start date of the permission, not proof that the authority existed or applied to the cited source on that date.
- `sources` names retained source identifiers; the gate does not distinguish use of the historical retained record from use of a corrected version of it beyond that identifier.
- A single `statedPurpose` is coded per decision; multi-purpose decisions are separate runs.
- No held case enters the gate (see the anchors above); the permission layer has not been applied to any real receiving decision.

## Next bridge

A held case would need all of the following in one dossier: a dated correction naming the corrected version and withdrawn sources; an authenticated recipient record of that version before the decision; a distinct later decision by the same deciding authority on the same question with stated reasons; and the decision's stated purpose against any recorded permission. Until then the gate stays synthetic, and the P0 rows of the [missing-evidence register](p2-p37-missing-evidence-register.md) remain the acquisition targets.
