# VERIFY — NOMOS

This page is a stranger-facing verification surface. It is not a proof of the whole research program.

## Fast check

```bash
PYTHONPATH=src python -m unittest discover -s tests -v
```

Then inspect one representative surface:

```bash
PYTHONPATH=src python -m nomos examples/divergence_replication_systematic.json --audit-divergence-replication
```

Expected structural state:

```text
TRANSPORTABLE_SYSTEMATIC_CANDIDATE
```

## What this fast path verifies

- the Python package imports;
- regression fixtures execute;
- declared structural invariants behave as encoded;
- divergence replication distinguishes row repetition, independent cluster replication, reviewer-conditional surfaces, case-mix-conditional surfaces, transport holds and calibrated systematic candidates.

## What it does not verify

- that a real-world person judgment is substantively correct;
- that a legal or moral consequence is justified;
- that a fixture is representative of any institution;
- that the encoded review contract perfectly captures a real review;
- that literature-backed scientific claims are true merely because tests pass;
- that GitHub CI succeeded unless an actual run/status is separately available.

## Verification ladder

1. **unit/regression** — implementation behavior;
2. **fixture semantic replay** — encoded research-state behavior;
3. **statement-faithfulness review** — code/spec matches the intended NOMOS claim;
4. **source/provenance review** — literature and internal genealogy support the stated bounded imports;
5. **world-contact** — separate, claim-specific empirical or institutional evidence where required.

No lower layer inherits a higher layer's authority.

## Node 22 active synthetic audit

```bash
node tests/test_consequenceRepair864.mjs
node tests/test_observationAuthority865.mjs
node tests/test_p2P39DecisionPairNegativeControls.mjs
node tests/test_p2P40AuthorizedUseGate.mjs
node tests/test_p2P41UsePermissionGate.mjs
node tests/test_originDriftGate.mjs
node tests/test_nq1ActToPersonWarrantGate.mjs
node tests/test_p2P43WarrantGroundProvenance.mjs
node tests/test_p2P44EventBoundaryInvariance.mjs
```

The three decision-pair files also run when `node tests/test_p2P32DecisionAuthority.mjs` (a listed CI step) is executed, and that entry point now imports the origin-drift gate, the NQ-1 act-to-person warrant gate, the P2-P43 warrant ground source boundary gate and the P2-P44 event-boundary invariance gate as well. These are model-relative only. The 0.865 readback-root rule has not been independently certified against real institutions, and the P2-P39/P2-P40/P2-P41 decision-pair controls are synthetic: no held case establishes receipt of a corrected version, or a recorded use permission, before a later decision. The P2-P42 literary anchor is a structure coding of already-read passages, not a new reading or a transcript of jurors' reasons. The P2-P43 source boundary gate compares reader-coded `claimant` and ground `source` strings only: a named source is not verified as independent in fact, and a self-supplied ground is not a finding of falsity. The P2-P44 occurrence identity (`act.occurrence`, `warrant.grounds[].occurrence`) is reader-coded too: a recorded occurrence is not verified as real, a sub-scene boundary is not certified correct, and the five-layer interface reports layer 5 as `not-evaluated-downstream`. The origin-drift gate reads direction only (see `docs/origin-drift-gate.md`); a `WATCH` or `LOCALIZATION-DRIFT` is not a research verdict. See `research/current.md` for current research state.

## Current executable surfaces

Python audits (`PYTHONPATH=src python -m nomos <example> <flag>`):

- Case Graph (default `audit_case`)
- Derived-record lineage (`--trace <record_id>`)
- Review Topology (`--calibrate-review`)
- Router Authority (`--audit-router`)
- Routing Learning (`--audit-routing-learning`)
- Feedback Support Restoration (`--plan-feedback-restoration`)
- Review Divergence (`--audit-review-divergence`)
- Divergence Replication (`--audit-divergence-replication`)
- Record Portability (`--audit-record-portability`)
- Correction Propagation (`--audit-correction-propagation`)
- Correction Concurrency (`--audit-correction-concurrency`)
- Correction Compaction (`--audit-correction-compaction`)
- Historical Reopening (`--audit-historical-reopening`)
- Recall Triage (`--audit-recall-triage`)
- Interim Protection (`--audit-interim-protection`)
- Restitution (`--audit-restitution`)
- Successor Duties (`--audit-successor-duties`)
- Joint Repair (`--audit-joint-repair`)
- Systemic Reopening (`--audit-systemic-reopening`)

Node synthetic gates run from the list above and from the CI-listed `tests/test_p2P32DecisionAuthority.mjs` entry point.

## Current version

**NOMOS-0.886** (research head; executable kernel `pyproject.toml` version 0.18.0). See [docs/VERSIONING_POLICY.md](docs/VERSIONING_POLICY.md) for the promotion contract and [research/current.md](research/current.md) for the current research gate.

The v0.8.0 marker describes the historical executable checkpoint at 0.865.

See:
- `README.md`
- `research/current.md`
- `docs/constitution.md`
- `docs/genealogy.md`
- `spec/`

## Trust boundary

NOMOS code audits structures and provenance. It does not output person merit, moral worth, legal guilt, blame, risk, or an institutional winner.


## Automation boundary

The repository may use CI as a test runner, but CI status is not scientific proof and automation must not mint research authority or alter contributor identity. The CI is read-only (`permissions: contents: read`) and must never author commits or push as `github-actions[bot]`. Human-authored changes alone amend the repository.
