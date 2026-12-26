# NOMOS

**Normative Ontology, Meursault, and Ontological Singularity**

한국어 연구명 **특이점의 형이상학**

NOMOS studies how institutions move from situated events to interpretations, person-level attributions, authorized decisions, consequences, and correction. The executable kernel audits those transitions by tracking evidence, authority, review paths, provenance and feedback separately. Its fixtures illustrate structural claims.

## Current research

A correction changes a source record. A recipient may still retain, consult or rely on an earlier version, and a later decision can apply a different authority or legal question. The current research asks what would establish authorized use of corrected evidence in an identified receiving decision, and whether a recorded use permission covering the stated purpose and every cited withdrawn source separates lawful narrow reuse from a stale citation. [Current research](research/current.md) · [Authorized-use gate](docs/research/p2-p40-authorized-use-gate.md) · [Use-permission gate](docs/research/p2-p41-purpose-bound-use-permission-gate.md) · [Purpose-bound record afterlives](spec/purpose-bound-record-afterlives-885.md) · [Source-authority correction](docs/source-authority-correction-885.md) · [Origin-drift gate](docs/origin-drift-gate.md).

A standing [origin-drift gate](docs/origin-drift-gate.md) reports when consecutive research gates stay in one domain without returning to the founding question.

[Verification](VERIFY.md) · [Research genealogy](docs/genealogy.md) · [Constitution](docs/constitution.md).

## Design rules

**POLICY-SELECTED FEEDBACK ≠ POLICY-INDEPENDENT VALIDATION.**

**FEWER OBSERVED CORRECTIONS ≠ FEWER CORRECTABLE ERRORS WHEN CORRECTION OPPORTUNITIES ALSO FELL.**

**OPERATIONAL ADAPTATION ≠ EPISTEMIC VALIDATION.**

**LEARNING VALUE DOES NOT AUTHORIZE HARMFUL EXPLORATION.**

Whenever a result would require collapsing heterogeneous questions into one number, NOMOS prefers typed structure, explicit bridges, provenance, HOLD, or nonidentification.

## Run

```bash
PYTHONPATH=src python -m nomos examples/shared_success.json
PYTHONPATH=src python -m nomos examples/review_topology_calibration.json --calibrate-review
PYTHONPATH=src python -m nomos examples/router_contestable.json --audit-router
PYTHONPATH=src python -m nomos examples/routing_learning_self_sealing.json --audit-routing-learning
PYTHONPATH=src python -m nomos examples/routing_learning_audited.json --audit-routing-learning
PYTHONPATH=src python -m nomos examples/feedback_restoration_safe.json --plan-feedback-restoration
PYTHONPATH=src python -m nomos examples/review_divergence_localized.json --audit-review-divergence
PYTHONPATH=src python -m nomos examples/divergence_replication_systematic.json --audit-divergence-replication
PYTHONPATH=src python -m nomos examples/record_portability_safe.json --audit-record-portability
PYTHONPATH=src python -m nomos examples/correction_propagation_safe.json --audit-correction-propagation
PYTHONPATH=src python -m nomos examples/correction_concurrency_safe.json --audit-correction-concurrency
PYTHONPATH=src python -m nomos examples/correction_compaction_safe.json --audit-correction-compaction
PYTHONPATH=src python -m nomos examples/historical_reopening_safe.json --audit-historical-reopening
PYTHONPATH=src python -m nomos examples/recall_triage_safe.json --audit-recall-triage
PYTHONPATH=src python -m nomos examples/interim_protection_safe.json --audit-interim-protection
PYTHONPATH=src python -m nomos examples/restitution_safe.json --audit-restitution
PYTHONPATH=src python -m nomos examples/successor_duties_safe.json --audit-successor-duties
PYTHONPATH=src python -m nomos examples/joint_repair_safe.json --audit-joint-repair
PYTHONPATH=src python -m unittest discover -s tests -v
```

## Map

[`docs/`](docs) · [`examples/`](examples) · [`research/`](research) · [`spec/`](spec) · [`src/`](src) · [`tests/`](tests) · [`tools/`](tools)

## Start here

[AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) · [VERIFY.md](VERIFY.md)

## Earlier README

The full chronology that used to be on this page is unchanged in [README at 9d1e17cc](https://github.com/WhoSia/NOMOS/blob/9d1e17cc91e408a9abaebe6574351cbaacd02ae3/README.md). "Current" labels there describe their own dates.
