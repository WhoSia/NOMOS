# NOMOS-0.885 P2-P40 — Dated correction, recipient receipt and the authorized-use gate

**Date:** 2026-12-25. **Status:** pre-registered executable gate and synthetic controls. No new source was acquired; no held case satisfies the gate; no claim of causal reliance, legal permission, outcome change or independent validation.

## Question

The [current research](../../research/current.md) asks what would establish authorized use of corrected evidence in an identified receiving decision. [P2-P37 evidence boundaries](p2-p37-evidence-boundaries.md) separate six edges: (1) correction actually made, (2) recipient version and receipt, (3) authority to use it, (4) reason-specific reliance, (5) a distinct later decision, (6) independently observed outcome. The [P2-P31 decision-record pair](../../tools/p2P31DecisionRecordPair.mjs) and [P2-P24 reason-transition checker](../../tools/p2P24ReasonTransition.mjs) already test the deciding authority, question, act identity, act order, stated reasons and withdrawn-ancestor provenance. Three edges were left outside the implementation:

1. a correction record carried no act date or version, so a withdrawn-ancestor citation could not be ordered against the correction;
2. no recipient receipt of the specific corrected version was represented;
3. nothing separated a citation of withdrawn material *after* the recipient could have received the correction from a citation made *before* any corrected version existed for the recipient (P2-P37 explanation 1, transmission failure).

P2-P31 names the missing observation: "one recipient's post-correction use of a particular version and the reason it gave". The [P2-P20 codebook](p2-p20-recipient-evidence-codebook.md) requires an authenticated recipient record that links receipt to the specific revised version.

## The gate

A pair enters the gate only after the existing P2-P31 checks return `separate-decisions` (same case, question and deciding authority; two distinct ordered acts; earlier and later acts are decisions).

A correction record carries:

- `locator` — where the correction act is recorded;
- `date` — the correction act date, YYYY-MM-DD;
- `correctedVersion` — identifier of the corrected record version;
- `withdrawnSources` — source or proposition identifiers withdrawn by the correction.

An optional recipient receipt record carries `locator`, `date` and `version`: an authenticated recipient record under the P2-P20 codebook. A receipt dated before the correction act is rejected as inconsistent. A missing or malformed correction date, corrected version or receipt field is rejected at the boundary.

The gate reports typed facts and a reading; it never emits a truth verdict:

| field | values |
|---|---|
| `correctionDate` | `before` / `same-day` / `after` relative to the later decision date |
| `receipt` | `before` / `same-day` / `after` relative to the later decision date; `version-mismatch` when the receipt names another version; `unobserved` when no receipt was supplied |
| `withdrawnAncestorCited` | `true` / `false`; `null` when the correction is not ordered before the decision |
| `status` | see below |

| status | meaning |
|---|---|
| `correction-after-decision` | the correction act postdates the later decision. A withdrawn-ancestor trace would be anachronistic; `afterProvenance` is `null`. |
| `correction-order-unresolved` | correction and later decision share a date; order is unresolved at date precision; `afterProvenance` is `null`. |
| `no-withdrawn-citation` | the correction precedes the decision and no later stated reason's provenance reaches a withdrawn source. This is not evidence that the corrected version was used. |
| `post-receipt-citation` | the correction precedes the decision, the recipient record establishes receipt of the corrected version before the decision, and at least one later reason still traces to a withdrawn ancestor. This is the only status in which post-receipt persistence is evidentially meaningful. |
| `receipt-unestablished` | the later decision cites a withdrawn ancestor but receipt of the corrected version is unobserved, same-day, after the decision, or of another version. Transmission failure (P2-P37 explanation 1) cannot be excluded. |

## What the gate does not establish

- that the recipient actually relied on the cited source — a citation is a tracked dependency, not illegality or causal reliance (P2-P24);
- that the use was legally permitted or authorized for a purpose — the 0.885 purpose-bound question is a separate determination and no field models it yet;
- that the outcome changed or that the correction is authentic beyond the reader's locator coding;
- that a `post-receipt-citation` case shows improper persistence rather than a lawful, purpose-bound use of a retained record ([P2-P37](p2-p37-evidence-boundaries.md) control).

## Pre-registered synthetic controls and the result that would refute the gate

These outcomes are fixed before the implementation commit. If any control yields another status, the gate is wrong and is corrected in a recorded commit rather than relabelled.

1. correction before decision, receipt before decision, later reason traces to a withdrawn source → `post-receipt-citation`, `withdrawnAncestorCited: true`.
2. the same pair without a receipt → `receipt-unestablished`, `receipt: 'unobserved'`, and `afterProvenance` still reports the withdrawn ancestor.
3. receipt same day as the decision → `receipt-unestablished`, `receipt: 'same-day'`.
4. receipt dated after the decision → `receipt-unestablished`, `receipt: 'after'`.
5. receipt naming another version → `receipt-unestablished`, `receipt: 'version-mismatch'`.
6. later reason cites only independent grounds → `no-withdrawn-citation`, `withdrawnAncestorCited: false` (with or without a receipt).
7. correction dated after the later decision → `correction-after-decision`, `afterProvenance: null`.
8. correction dated the same day as the decision → `correction-order-unresolved`, `afterProvenance: null`.
9. receipt dated before the correction act → `RangeError`.
10. missing correction date, corrected version or receipt fields → `TypeError`.

Refuting result: a control that produces a status other than the fixed one, `afterProvenance` that is non-null when the correction is not ordered before the decision, or a `post-receipt-citation` from a reason whose provenance does not reach a withdrawn source.

## Real held anchors: none enters the gate

These are structure checks of already-held records, not new observations. No observation or receipt is invented.

- *Patrick*: reported denial 2023-05-01; reported upstream correction in May 2023 with no authenticated date or corrected version; no recorded receipt to the lender and no later same-lender decision. The pair ends at `no-later-decision` before the gate is reached.
- *Ibrahim*: the court correction order of 2014-01-14 and the visa refusal of 2014-04-14 differ in deciding authority and question → `scope-mismatch`. Compliance was filed on 2014-04-15, after the refusal. A hypothetical same-scope pair would not be a record of this case.
- *Fikre*: May 2016 notice ends at `no-later-decision` / `unresolved-authority`; no individual operative decision or receipt is held.
- *Cortez*: the dealer's June 3 readback is not a proven post-correction decision; the source correction before it is unestablished.
- *Federal Water*: the orders are agency acts in a different procedural posture; no recipient-version record is held.

The gate therefore registers, for every held anchor, the bridge that is missing rather than a correction-failure outcome.

## Result — 2026-12-25

The gate is implemented in the [P2-P24 reason-transition checker](../../tools/p2P24ReasonTransition.mjs) and reached through the unchanged [P2-P31 decision-record entry point](../../tools/p2P31DecisionRecordPair.mjs). [Synthetic controls](../../tests/test_p2P40AuthorizedUseGate.mjs) cover the ten pre-registered cases above; all ten returned the fixed outcome and no refuting result appeared. The P2-P24, P2-P27 and P2-P31 regression files were updated to supply a correction date and corrected version. The P2-P39 negative-control file had never been listed in the workflow's explicit `node tests/...` steps; together with the P2-P40 file it runs green locally on Node 22.14.0 and in a local replay of every current CI step, but adding the two lines to `.github/workflows/ci.yml` could not be pushed because the connected GitHub credential is a GitHub App token without `workflows` permission. That workflow edit remains pending.

A correction record without `date` or `correctedVersion` is now rejected at the boundary, so no caller can receive an unordered withdrawn-ancestor trace. The statement in the [P2-P24 protocol](p2-p24-reason-transition-protocol.md) that date order lies outside the implementation is narrowed to the ordering of correction and receipt against the later decision.

### Recorded limits

- A receipt record is a reader-coded locator, date and version, not an authenticated digital receipt; authenticity remains a provenance-review duty.
- `post-receipt-citation` shows only that a later stated reason still traces to a withdrawn source after the recipient record establishes receipt. It does not show actual reliance, improper persistence, illegality or a changed outcome.
- Purpose-bound use permission (0.885) is not modelled: lawfully authorized use of a retained record is indistinguishable from stale reuse at this layer.
- No held case enters the gate (see the anchors above); the gate has not been applied to any real receiving decision.

### Next bridge

The next observation that could turn this synthetic gate into a real result is an authenticated recipient record of a specific corrected version, dated before a distinct later decision by the same deciding authority on the same question, with stated reasons. The P0 rows of the [missing-evidence register](p2-p37-missing-evidence-register.md) remain the acquisition targets.
