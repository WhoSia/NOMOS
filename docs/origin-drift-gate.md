# Origin-drift gate — standing localization-drift guard

**Date:** 2026-12-26. **Status:** implemented and run from a CI-listed test entry point.

## 1. Owner warning and founding anchor

On 2026-11-21 01:52 (NOMOS 12, message 27) the owner asked for a research-direction review:

> "마지막에 연구 방향성을 연구 책임자로서 좀 검토해줘. 특히 네오모스가 처음에 가졌고 있었던 야심찬 것들이 우리 너무 지역[적]으로 들어가는 건 아닌지 같은 것들 쭉 봐줘."

The archive review of MQR and NOMOS chats (2026-12-26, `work/mqr_nomos_unanswered_harvest_20261226/UNANSWERED_QUESTIONS_RESTORED.md`) records that the reply was a 250-character start notice and the chat ended; no NOMOS turn followed. The same concern appears three earlier times: NOMOS 2, 2026-08-30 ("질문이 가면 갈수록 좁아지는 것 같다?"), NOMOS 3, 2026-08-30 ("너무 고인으로 국소화된 거 아닌가? 범위가?"), NOMOS 5, 2026-09-10 ("너무 행정[적]으로 빠지는 건 아닌지도 돌아보자"). The review records that each earlier round returned to the origin (0.180, 0.246, 0.730) and later drifted back into one case or domain.

The founding anchor is [docs/origin.md](origin.md). Its standing question:

> when a world containing persons, supports, institutions, records and interpretations produces an outcome, what may legitimately be inferred about the person, by whom, for which consequence, under which provenance and defeat conditions?

## 2. What the gate reads

The gate is deterministic, offline, and text-based; it calls no model. One **step** is one research gate (for example `## P2-P41 — …` in [research/current.md](../research/current.md)) or one commit subject.

A step carries:

- `id` — gate id or commit short hash;
- `title` and `text` — the heading and body, or the commit subject;
- `originReturned` — whether the step returns to the founding question;
- `domain` — one detected domain label, or `null`;
- `cases` — named cases cited in the step.

Text classification (`tools/originDriftGate.mjs`):

- **Origin-return anchors** — `Camus`, `Meursault`, `L'Étranger`, `The Stranger`, `person-wide`, `act-relative`, `founding question` / `founding ambition`, `origin`, `normative field`, `physical field`, `social physics`, `absurdity`, `singularity`, `revolt` / `révolte`, `특이점`, `규범적 장`, `물리적 장`, `반항`.
- **Domains** — `record-afterlife`, `review-routing`, `remediation-authority`, `person-attribution`. The label with the most term hits wins; a tie, or no hit, gives `null`.
- **Cases** — a fixed lexicon of names already discussed in the public docs (Ibrahim, Patrick, Kashem, Fikre, Cortez, Federal Water, …), reported only to show which case cluster a run cites.

A step is **localized** when `originReturned === false` and a single domain is detected. A **localization-drift window** is `threshold` (default 3) or more consecutive localized steps that share one domain. A run one step short of the threshold is reported as a **watch**. Three things end a run: an origin return, a change of domain, and a step with no detected domain.

`node tools/originDriftGate.mjs research/current.md` reads the research head; `--commits <git-log.txt>` reads `git log --format='%h %ad %s' --date=short` lines in the order given (use `--reverse` for chronological order). Exit code 1 means `LOCALIZATION-DRIFT`, 0 means `WATCH` or `CLEAR`, 2 is a usage or input error. Explicit `originReturned`, `domain` and `cases` fields override text classification when a ledger supplies them.

## 3. Pre-registered controls and the refuting result

Controls are in [tests/test_originDriftGate.mjs](../tests/test_originDriftGate.mjs) and were fixed before the first run:

1. Three consecutive localized steps in one domain → `LOCALIZATION-DRIFT`, window length 3.
2. Two consecutive localized steps → `WATCH`, not drift.
3. An origin return in the middle resets the run.
4. An origin return after two localized steps does not erase a later drift.
5. Switching domain ends the run; alternating domains give `CLEAR`.
6. A step with no detected domain is neutral and breaks the run.
7. A longer run is one window; the reported cases are the union and intersection.
8. Text classification: origin anchors, domains and case names, including a governance subject that matches no domain.
9. Explicit fields override the text classifier.
10. Boundary validation: empty or non-array steps, threshold not a positive integer, duplicate step ids, empty ids, non-string domain and non-array cases are rejected.
11. `parseResearchHead` reads only `## P2-Pxx — Title` sections; `parseCommitLog` ignores non-log lines.
12. The live research head must not be in `LOCALIZATION-DRIFT`.
13. A third localized step spliced into the live head trips the rule.

Refuting result: a control that yields another status, window or warning; a `LOCALIZATION-DRIFT` produced by fewer than `threshold` consecutive localized steps, by steps in different domains, or by a run containing an origin return or a neutral step; a drift window that is not reported in `windows`; or a live head that stays `LOCALIZATION-DRIFT` silently.

## 4. Result — 2026-12-26

`node tests/test_originDriftGate.mjs`: all controls pass; the live research head reads:

```text
origin-drift gate · research head research/current.md · 5 steps · threshold 3
status: WATCH
origin returns: P2-P38, P2-P39
max localized run: 2 (P2-P40..P2-P41, record-afterlife)
WATCH: P2-P40..P2-P41 (2 of 3 consecutive localized steps in record-afterlife); one more step without an origin return triggers localization-drift
```

- **Research head (P2-P37 … P2-P41)** — `WATCH`, not drift. P2-P38 and P2-P39 return to the origin; P2-P40 and P2-P41 are two consecutive localized steps in `record-afterlife`. One more localized gate without an origin return produces `LOCALIZATION-DRIFT`.
- **Commit history, P2-P37 … P2-P41 era** (`git log --reverse --format='%h %ad %s' --date=short 57e7540^..HEAD`, 30 commits) — `LOCALIZATION-DRIFT`:

```text
status: LOCALIZATION-DRIFT
origin returns: 9aaa215, 87a71ac, dae4b60
max localized run: 8 (2b68ef0..acaa1f1, record-afterlife)
WATCH: 9a0898a..2bb3880 (2 of 3 consecutive localized steps in person-attribution)
LOCALIZATION-DRIFT: 2b68ef0..acaa1f1 (8 consecutive localized steps in record-afterlife, threshold 3); cases: none
```

  The eight-commit window is the P2-P40 work (`2b68ef0`, `f2aacbe`, `c4c665c`, `7636768`) immediately followed by the P2-P41 work (`7ca2615`, `0c58367`, `babafbb`, `acaa1f1`). Commit subjects are thin text: a subject that matches no domain (for example `c41cfc3`, `7e343e5`) ends the run, so this count is conservative.
- **CI** — `tests/test_p2P32DecisionAuthority.mjs` (listed in `ci.yml`) imports `tests/test_originDriftGate.mjs`, following the same import-chain the P2-P39/P2-P40/P2-P41 files use, so the guard runs inside CI without a workflow edit. Node test files: 62/62 pass; Python unit tests: 129/129 OK.

## 5. Honest direction review — the 2026-11-21 warning

- The warning was raised four times and each earlier round answered by returning to the origin, then drifted again. The fourth warning received no research answer.
- Since it, two gates returned to the origin: P2-P38 ("Philosophical origin and legitimacy of person-wide inference", *L'Étranger* and action-to-person inference) and P2-P39 ("re-center the original Camus problem of act-relative versus person-wide warrant").
- P2-P40 ("Dated correction, receipt and the authorized-use gate") and P2-P41 ("Purpose-bound use permission after receipt") then stay inside one domain — correction, receipt, use permission, `statedPurpose`, `usePermission` — with no origin anchor in either section. They answer a gap P2-P37 recorded, and they are not wrong for that. They are also the fifth and sixth consecutive research rounds whose empirical anchors are the same five held legal/administrative matters: Ibrahim, Patrick, Kashem, Fikre, Cortez, Federal Water. No non-legal record domain has been tested.
- The gate's reading: the research head is one localized gate below the threshold, and the era's commit history is in drift. The pressure the owner named is present in the record, not a false alarm.
- The gate does not judge whether P2-P40 or P2-P41 are good research. It records direction only, and a step that writes an origin word without engaging the question would reset a run; the gate cannot verify engagement.

## 6. Next questions — micro-refinement versus origin expansion

1. **NQ-1 (origin expansion, first).** Return to *L'Étranger*: which exact transition turns an act-relative judgment (what Meursault did, in that setting) into a person-wide warrant (what kind of person he is, what must be concluded about him)? Use the legal cases only where they discriminate rival readings. Refuting result: if the act-to-person transition is fully explained by procedure without any person-wide warrant claim, the founding question must be restated.
2. **NQ-2 (cross-domain balance).** Does the 0.885 separation (retention, access, permitted use, decision authority, observed consequence) hold in a non-legal record domain — for example medical-record correction or scientific retraction and citation survival — and which part is legal-administrative rather than domain-general? Refuting result: if the links collapse outside law, the claim is legal-specific and should be stated as such.
3. **NQ-3 (conditional micro-refinement, stop rule).** P2-P41's `permitted-use-recorded` advances only when a real dossier supplies a dated correction naming the corrected version, an authenticated recipient receipt before a later same-authority same-question decision with stated reasons, and that decision's stated purpose against a recorded permission. Without one, freeze new case-level fields and spend the next gate on NQ-1.

## 7. Recorded limits

- The lexicons are a reading aid, not a taxonomy and not a score.
- Commit mode classifies subjects only; body text and changed files are ignored.
- `domain` labels describe the dominant vocabulary; a tie returns `null` and ends a run.
- Passing the gate does not make a research step worthwhile; failing it does not make one worthless. It reports one direction signal the owner asked to keep in view.
