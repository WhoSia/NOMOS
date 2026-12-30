# NOMOS Versioning Policy

**Current head:** `NOMOS-0.886` (2026-12-31), with the machine-readable contract in [`docs/versioning_policy.json`](versioning_policy.json). The policy below makes the research version move on evidence, because the research head stayed at `NOMOS-0.885` while four gates (P2-P40, P2-P41, P2-P42, P2-P43) and the P2-P44 counterexample had already landed. A verified result is not parked until a later rewrite: it is promoted when the gate is met, and the next gate is named in the same commit.

## 1. What a version number is

- `NOMOS-0.XXX` is the **research version** named in `research/current.md`, `VERSION`, `README.md` and the Notion official page. It advances by `0.001` per promoted gate.
- The executable kernel version in `pyproject.toml` (`0.18.0`) is a separate marker and is not bumped by a research-version promotion unless the Python kernel itself changes.
- Every promotion carries a canonical **official name** in the form `NOMOS-0.XXX — <Name>: <subtitle> & the Primitive Question of <question>`, and a lowercase slug `spec/<slug>-<XXX>.md`.
- A version is a record of a bounded claim and its verification surface. It never certifies world-contact, empirical truth, legal merit or a person's worth; `VERIFY.md` still governs which layer a claim is read at.

## 2. Anti-stagnation rule (mandatory)

> **When a promotion trigger below is met, promote in the same working session. Leaving the research head at the old number is a policy violation, not caution.**

- A gate that is already met may not be held open "until the next round" once its evidence is committed.
- One promotion promotes one bounded result. Do not bundle several unmet gates into one version number to reduce the count.
- If a round produces a negative result or a HOLD instead of a new gate, that is recorded in `research/current.md` under the current version; a new version is not minted for a HOLD alone.
- Every promotion ends by writing the **next gate** into the roadmap table below (and into `docs/versioning_policy.json`).

## 3. Promotion triggers (objective)

Any one of these is sufficient once its evidence is committed to `main`:

| ID | Trigger | Objective evidence |
| --- | --- | --- |
| T1 | **Verified counterexample or non-identifiability** | A failing-then-fixed regression test reproduces the counterexample against the prior head, and the pre-fix failure is recorded (commit, test name, observed pre-fix reading). |
| T2 | **New architectural layer or typed interface** | A named layer or interface changes the record contract, has regression tests, and keeps all earlier tests green. |
| T3 | **Verified research result** | A pre-registered gate, strong-rival test or source audit returns its fixed outcome in committed code or text. |
| T4 | **Correction** | A published claim is corrected with a recorded errata note and a test or source check. |

Not triggers on their own: a refactor with unchanged readings, a documentation typo, re-running an unchanged claim, or an unimplemented proposal.

## 4. Promotion checklist (all required)

1. `research/current.md` — title is `# NOMOS-0.XXX — Current research, <gate>`; the new gate section states the result, what it does not establish, and the exact test file.
2. `spec/<slug>-<XXX>.md` — official name in full, formal status, predecessor closure, the change, the boundary of what the version does not establish, and the next proposed version (proposal only).
3. `VERSION` — root file contains the new `NOMOS-0.XXX` string.
4. `README.md` — "Current research" names the new head; earlier gates stay as recorded.
5. `VERIFY.md` — the new executable surface and Node test entry are listed; "what this does not verify" is honest.
6. Tests — the new regression file passes, and the full local suite is recorded: every `tests/*.mjs` file and `PYTHONPATH=src python -m unittest discover -s tests`.
7. This policy's roadmap table marks the gate **promoted** with the date and commit, and states the next gate in pass-criteria form.
8. Git — micro-commits on `main` only (one logical unit per commit), author and committer `WhoSia <71053804+WhoSia@users.noreply.github.com>`, zero AI attribution trailers, no `.github/workflows/` edits, fast-forward push, and tag `v0.XXX` pushed on the promotion commit.
9. Notion — official `NOMOS-0.XXX` page under the NOMOS research parent, `04. NOMOS Current State Capsule` LIVE addendum at the top, predecessor page marked promoted, official source note (if any) updated, and `pages inspect` readback.
10. Cleanup — scratch clones and temporary files removed; `git status` clean.

A promotion that skips any checklist item is incomplete and is fixed before the next gate starts.

## 5. Roadmap — exact gates and pass criteria

| Version | Official name | Status | Pass criteria (unambiguous) |
| --- | --- | --- | --- |
| **NOMOS-0.886** | **Event Boundary Invariance & the Five-Layer Attribution Interface: Occurrence Identity, Sub-Scene Segmentation, Source Provenance & the Primitive Question of When a Split Scene Counts as a Second Situation** | **PROMOTED 2026-12-31** | Reproduce the P2-P43 sub-scene counterexample pre-fix; add `occurrence` boundary provenance to P2-P42/P2-P43; add `tools/nomosFiveLayerInterface.mjs` (`readBoundaryLayer`, `readFiveLayerRecord`, `assessBoundaryInvariance`); all pre-registered P2-P44 controls and legacy controls pass; Node 65/65 files and Python 129 tests OK; tag `v0.886`. |
| **NOMOS-0.887** | Segmentation Invariance Enforcement & Adversarial Boundary Suite | NEXT | (a) An exhaustive refinement/coarsening grid over small boundary records (all partitions of up to 4 scenes into occurrences, both with and without a cross-occurrence ground) shows identical `status`, `warrant`, `groundEvents`, `independentEvents` and `groundSource` for every split that preserves occurrence groups; (b) adversarial label attacks (duplicate scenes, reordered grounds, embedded whitespace, re-labeled sub-scenes, boundary-term spoofing) either stay invariant or are rejected at the boundary with `TypeError`; (c) a documented `boundaryBasis` guard: a record whose boundary basis is `scene-label-fallback` cannot read `person-wide-warrant-recorded` on an unrecorded second scene label — it is reported as `HOLD`/unverified boundary basis (fail-closed contract change with migration note); (d) new regression test file, full Node and Python suites green, tag `v0.887`. |
| **NOMOS-0.888** | Boundary-Setter Authority & Institutional Segmentation Coupling | PLANNED | (a) Layer 2→5 coupling: a reader-coded `boundarySetter` (who fixed the scene boundary) and a `boundaryChallengeRoute` (who may contest it) are added to the record contract; (b) at least one pre-registered synthetic control shows that changing the boundary setter without provenance marks the reading `boundary-authority-unrecorded`; (c) a boundary reclassification by an authority is treated as an authority decision (not as new observation) and keeps the person-wide reading unchanged unless a distinct occurrence is recorded; (d) spec + test + full suites green, tag `v0.888`. |
| **NOMOS-0.889** | Cross-Episode Independence & Occurrence-Identity Provenance | PLANNED | (a) Source-dependency-aware independence: repeated scenes from one source across scenes count once; a single occurrence reported by two labels from the same source is counted once; (b) occurrence-identity attestation fields (`occurrenceAttestedBy`, locator) recorded and validated; (c) adversarial controls: same-source double counting, circular attestation, occurrence renaming; (d) if non-identifiability persists, record the negative result and stop rather than inflate the claim; (e) spec + test + full suites green, tag `v0.889`. |

A version listed as NEXT or PLANNED is a proposal. Its title is fixed only when the gate is met; until then it is written as proposed only, not opened.

## 6. Promotion contract (JSON)

The machine-readable contract is `docs/versioning_policy.json` (`nomos.versioning_contract/v1`), whose compact shape is:

```json
{
  "schema": "nomos.versioning_contract/v1",
  "version": "NOMOS-0.886",
  "updated": "2026-12-31",
  "numbering": { "scheme": "NOMOS-0.XXX", "step": 0.001, "kernel_version_separate": true },
  "anti_stagnation": { "promote_in_same_session": true, "max_rounds_after_gate_met": 0 },
  "triggers": ["verified_counterexample", "architectural_layer", "verified_result", "correction"],
  "non_triggers": ["refactor_only", "docs_typo", "rerun_unchanged_claim", "unimplemented_proposal"],
  "checklist": ["current_md", "spec", "version_file", "readme", "verify", "tests",
                "policy_roadmap", "git_commits_and_tag", "notion_sync_readback", "clean_tree"],
  "roadmap": [
    { "version": "NOMOS-0.886", "status": "promoted", "promoted_on": "2026-12-31" },
    { "version": "NOMOS-0.887", "status": "next" },
    { "version": "NOMOS-0.888", "status": "planned" },
    { "version": "NOMOS-0.889", "status": "planned" }
  ]
}
```

Other labs mirroring this contract should keep the same field names so a promotion can be checked mechanically.

## 7. What a promotion does not certify

A NOMOS version records a structural claim, its typed reading contract and its regression surface. It does not certify empirical world-contact, legal validity, the truth of a person-wide predicate, or that a synthetic fixture represents any institution. Read the layer a claim is at via `VERIFY.md`; do not upgrade a lower layer's claim by reading it at a higher layer.
