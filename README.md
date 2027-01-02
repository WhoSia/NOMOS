# NOMOS

**Normative Ontology, Meursault, and Ontological Singularity**

한국어 연구명 **특이점의 형이상학**

NOMOS studies how institutions move from situated events to interpretations, person-level attributions, authorized decisions, consequences, and correction. The executable kernel audits those transitions by tracking evidence, authority, review paths, provenance and feedback separately. Its fixtures illustrate structural claims.

## Current research

Current head: **NOMOS-0.886** — [Event Boundary Invariance & the Five-Layer Attribution Interface](spec/event-boundary-invariance-886.md) ([versioning policy](docs/VERSIONING_POLICY.md)).

The research head returns to the founding question of *L'Étranger* (NQ-1): which exact transition turns an act-relative judgment — what Meursault did, in that setting — into a person-wide claim about what kind of person he is? The [act-to-person warrant gate](docs/research/p2-p42-nq1-act-to-person-warrant-gate.md) reads a reader-coded record of an act, an act-relative judgment, a norm supplied inside the hearing, a person-wide claim and a recorded person-wide warrant. The [warrant ground source boundary gate](docs/research/p2-p43-warrant-ground-source-boundary.md) adds whether the cross-event ground that carries an observed warrant comes from a source other than the party asserting the claim, reading `person-wide-self-supplied-grounds` when it does not. The [event-boundary invariance gate](docs/research/p2-p44-event-boundary-invariance.md) adds the Layer 2 occurrence identity (`occurrence`) so a sub-scene split of one recorded occurrence cannot count as a second situational episode, and [the five-layer interface](tools/nomosFiveLayerInterface.mjs) reports 물리적·사회적 사건 → 사건의 분절과 경계 설정 → 규범적 행위 해석 → 인물 전체 귀속 → 제도적 판단·결과 with layer 5 not evaluated. The previous record-afterlife gates ([authorized-use](docs/research/p2-p40-authorized-use-gate.md), [use-permission](docs/research/p2-p41-purpose-bound-use-permission-gate.md), [purpose-bound record afterlives](spec/purpose-bound-record-afterlives-885.md)) remain as recorded.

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
PYTHONPATH=src python -m nomos examples/derived_record_valid.json --trace r1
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
PYTHONPATH=src python -m nomos examples/systemic_reopening_safe.json --audit-systemic-reopening
PYTHONPATH=src python -m unittest discover -s tests -v
```

## Map

[`docs/`](docs) · [`examples/`](examples) · [`research/`](research) · [`spec/`](spec) · [`src/`](src) · [`tests/`](tests) · [`tools/`](tools)

## Start here

[AGENTS.md](AGENTS.md) (thin router → [docs/agents/constitution.md](docs/agents/constitution.md) · [docs/agents/knowledge-inbox.md](docs/agents/knowledge-inbox.md)) · [CLAUDE.md](CLAUDE.md) · [VERIFY.md](VERIFY.md) · [Versioning policy](docs/VERSIONING_POLICY.md)

## Earlier README

The full chronology that used to be on this page is unchanged in [README at 9d1e17cc](https://github.com/WhoSia/NOMOS/blob/9d1e17cc91e408a9abaebe6574351cbaacd02ae3/README.md). "Current" labels there describe their own dates.
