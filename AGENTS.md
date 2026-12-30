# NOMOS agent rules

## Founding question and ambition (owner direction, 2026-09-01, 2026-11-21)
NOMOS began with the 71-page report "특이점의 형이상학: 뫼르소, 규범적 장의 붕괴와 21세기 알고리즘적 타자" and now audits how institutions move from situated events to person-level attribution, authorized decisions, correction and record afterlives. Keep the early ambition in view; do not let the work shrink into a locally tidy sub-case. If a step is getting local, say so and return to the founding question.

## Claim boundaries
- Papers may be attacked and borrowed from, but their authority is not our argument (owner, 2026-09-01). Do not dissolve our originality into a paper's vocabulary.
- NOMOS audits structures and provenance only: it never outputs a person's merit, moral worth, legal guilt, blame, risk or an institutional winner.
- Every cited paper that we did not write gets a DOI or link (owner, 2026-10-09). If it is not in `RESEARCH_OS_LITERATURE`, it goes to the single Google Doc `00_MISSING_LITERATURE` (re-read, append, read back).
- Always print the full official name in full (owner, 2026-08-30); no shorthand.

## Working rules
- Finish what you start: never end a turn on a "start declaration" without a verdict and the next step (owner, 2026-08-29). A court runs to a verdict, a HOLD with its reason, or a named blocker.
- `main` only; no new branches unless the owner asks (owner, 2026-10-17). Retired code goes to Drive with its SHA verified first.
- Commit small verified units as `WhoSia <71053804+WhoSia@users.noreply.github.com>`; no AI attribution trailer; GitHub Actions and bots never author commits (owner, 2026-10-04).
- Evidence labels: FACT / INFERENCE / UNVERIFIED. Never invent a date, number or metadata field.
- Read with a human eye (owner, 2026-10-09): write for a reader, not for a schema. No AI-flat patterns; no stacked empty caveats.
- Cleanup: "깨끗한 사람은 남기고 간 자리도 깨끗하다" — scratch files and superseded shells leave the tree once the receipt is saved.

## Code defaults (owner direction, 2026-12-25)
- Lazy-senior reuse first: prefer existing repo code, the standard library and an already-installed dependency before writing a new helper, wrapper or abstraction. Delete unused helpers instead of keeping them "for later". No speculative frameworks or config layers.
- Keep it safe: boundary validation, error handling, security boundaries and small tests stay mandatory; "lazy" never means skipping checks.
- Native speed only where measured: rewrite a path in Rust (or another native language) only when profiling shows it is the hot path, and record the measured before/after numbers in the receipt. No full rewrite by language taste.

## Scope and upkeep (owner, 2026-12-25)

- Versioning is binding: `docs/VERSIONING_POLICY.md` (machine-readable `docs/versioning_policy.json`). When any promotion trigger is met — a verified counterexample with a failing-then-fixed test, a new architectural layer or typed interface, a verified research result, or a correction — promote the research head (`NOMOS-0.XXX`) in the same session: official name, `spec/<slug>-<XXX>.md`, `VERSION`, `research/current.md`, `README.md`, `VERIFY.md`, tests, roadmap, micro-commits on `main`, tag `v0.XXX`, Notion sync. Never hold the head at the old number once a gate is met.
- After each commit run `git log -1 --format='%an <%ae> | %cn <%ce>%n%B'` and check identity and trailers. Fetch before pushing, push fast-forward only, and never rewrite history without the owner's approval.
- `README.md` holds the current state only. Replace the status text instead of stacking dated entries on top; history lives in Git, Drive and Notion.
- Extend an existing experiment or document before adding one. Actively work at most three lines at once; park one with a one-line reason before opening another.
- Before a run meant to confirm something, commit the question, the method and the result that would refute it. Report failed and negative runs next to successful ones.
- A promotion names the next gate in the roadmap table (`docs/VERSIONING_POLICY.md` §5) before the session ends.
- Handing work to another model: in the lab's Notion page, newest at the bottom, write sender, receiver, time, base commit and numbered requests. Re-read the page and fetch before saying what the other side did or did not do.

## Knowledge inbox

Shared by every AI working here (GPT and Claude). Chat memory does not carry over between sessions or providers; these pages do.

- Before substantive research: read the open list (「미처리 목록」) at the top of the Notion page "Research Telegram — Cross-Lab Knowledge Dispatch & Inbox". For each entry addressed to NOMOS, read its source, record ACK, APPLIED (with an evidence link), DEFERRED or REJECTED (with a reason) under the telegram, and remove its line from the list. Also read this project's rows in the Paper Study Notes view 「연결 대기」 (view-mode query), judge each, record a one-line judgment in its 「연결 메모」 (if it changes the next step, apply it and add this project to 「관련 연구」), then remove this project's name from 「연결 대기」.
- Before reading a paper: search "Research OS — Paper Study Library" for an existing note and extend it instead of starting a new one.
- When finishing: if a result, counterexample, correction or method would change another project's next step, append a telegram (`RT-YYYYMMDD-NNN`, following the rules on that page) and add its line to the open list. Otherwise send no telegram: if a study note or result touches another project without changing its next step, set 「연결 대기」 to that project on the study note with a one-line 「연결 메모」. Never leave a cross-project link only in a chat report.
- Without Notion access, write "Inbox unchecked" in the report.

## Shared harness pointers (`WhoSia/dispatch-hub@84d60f3`, checked 2026-12-30)
- Task routing lives in `WhoSia/dispatch-hub` `rules/HARNESS_INDEX.json` (sha256 4ba0d2ddecada76fbd2aeea0eeda5b071f0bc4f6aa634851c0bb65ec4a1ac426; identical at `dispatch-hub@84d60f3813d63a30215b964c333e3598c4611240` and `main@92cb0da07c816ae5b1abd051648c87744a5d6e7b`). Read only the rule slice the index names for the task type.
- **Harness Pack v3**: `GIT_BRANCH_POLICY_V1.json` (micro-commits straight to `main`), `GITHUB_IDENTITY_WHOSIA_V1.json`, `WINDOWS_BAT_PS1_HYGIENE_V1.json`, `SCAN_OCR_AND_CURRICULUM_V1.json`, `CSAT_DIGITIZATION_PIPELINE_V1.json`, `CROSS_MODEL_REVIEW_VERIFY_V1.json`, `DRIVE_BACKUP_AND_ARCHIVE_SAFETY_V1.json`, `TASK_ENVELOPE_V1.json`.
- **Agent-Agnostic Harness v4** (`pickle_only: false`, `agent_compatibility: [claude, codex, gpt, gemini, local_ollama, human, pickle]`): `KNOWLEDGE_LOOP_V1.json`, `SLOP_GATE_PARITY_V1.json`, `ARCHIVE_BEFORE_RETIRE_V1.json`, `DESIGN_ANTI_BUSY_V1.json`, `SHORTS_SEASON_3EP_V1.json`.
- Zero-token knowledge loop before substantive research: clone `https://github.com/WhoSia/dispatch-hub`, run `node tools/knowledge_query.mjs --lab NOMOS` and `--ledger` (Node >= 20, stdlib only, 800-token cap), and cite the returned note ids or record that none answers. `ARCHIVE_BEFORE_RETIRE_V1` applies to any file retirement here: zero active references, Drive `NOMOS/_archive/` archive with a SHA-256 round-trip, and only then `git rm`.

## Anti-Drift & Lean Context (H33)
- Pin at start (immutable across compactions): write 3–5 lines once — `GOAL` (exact user outcome), `KEEP/BAN` (hard constraints & exact IDs/terms), `VERIFY` (done criteria) — never paraphrase from summary memory; re-read the pinned block after any compaction/long gap.
- Log short, pointer-first: ≤1 line per step (`fact + ID/path/commit/hash + delta`); no prose recaps, pasted outputs, or stacked history (details live in Git/Drive/receipt).
- Read lean, preserve essence: load JSON/TOC/targeted diffs before full files; never trim hard constraints, exact numbers, or user prohibitions to save tokens.
