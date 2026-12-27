# PROGRESS.md: read first, every session

## Position

- **Milestone 1: Real votes.** Nothing done yet; everything is ready to start.
- **Next:** case 0,
  `milestones/1-real-votes/sessions/00-start-it-yourself.md`, then case 1.
- **Finish line:** a heatmap of which parties vote together, and one broken
  query repaired.

## Next session: first thing to do

Start Docker on your Mac and open case 0. You type the `docker compose` commands
yourself.

## The story so far

You ran a server by hand and watched what dies with it. You traced a request
from phone to Postgres and back, and can say which layer breaks when. You saw
Postgres read 5 million rows to answer a small question (84 ms), and found out
that a foreign key doesn't bring an index. You checked the Tweede Kamer API
yourself. You began on SQL, met a table dwarfed by its events, and found that a
column comment documents a rule without enforcing it. Now the real votes come
in.

## Rhythm

- Sessions of 45–60 minutes, each finishing one case. Wednesday or Friday
  evening is a target, not a promise.
- Gaps are fine. There's no catching up to do afterwards.

## Threads to pick up later

- **Why the API stores vacant seats as rows** (noticed by the student,
  2026-09-04). A gap can't distinguish "empty" from "we don't know". Use it as
  the opening case for time in milestone 2.
- **Where state lives:** page HTML exists twice, as source on the server and
  as the rendered copy in the browser. For the auth add-on.

## Claim ledger

Résumé-grade claims, added **only** when a finish line is passed, each backed
by an artifact in this repo. Empty is the honest starting state.

| Claim | Evidence | Earned |
|---|---|---|
| Can trace an HTTP request end to end (DNS → kernel → TLS-terminating proxy → app → pool → Postgres and back), name each layer's job and owner, and reason about failure when any single layer dies | `phases/phase-0-orientation/notes/request-lifecycle.md`; Phase 0 gate retake 2026-09-16 | 2026-09-16 |

## Session log

*(Tutor appends one row per session, including short ones. "Next first step"
is the cold-start hook for the following session.)*

| Date | Hours | What happened | Next first step |
|---|---|---|---|
| 2026-08-27 | — | Course scaffolded by tutor. Decisions: capstone = Tweede Kamer vote tracker (official OData API); Postgres via Docker; anchor = weekday evening (day TBD); 4–6 h available this week. | Run `00-smoke-test.md` |
| 2026-08-30 | 0.5 | Exercise 00 done. `make up` clean, gym seeded (5M `plays`). Predictions: row count right (5M), both timings wrong. `EXPLAIN ANALYZE` introduced; predicted `Index Scan`, got `Parallel Seq Scan`, 1.67M rows discarded per worker. Corrected: FKs don't create indexes in Postgres. Baseline receipt for Module 1.7: **84ms** for `count(*) FROM plays WHERE user_id = 4242`. Anchor weekday: Wed or Fri, unguaranteed. | Start `01-a-server-is-a-process.md` |
| 2026-09-01 | ~2 | Module 0.1 A–D. HTTP server started, `curl -v` dissected line by line, `lsof -i :8000`, process killed, one response typed by hand into `nc`, state table filled and corrected. Taught: HTTP/1.0 vs 1.1 connection reuse, the connection 4-tuple and ephemeral ports, what dies with a process (binding, sockets, heap — not disk), status codes are for machines, session state as client identifier + server record. Two live findings from his own machine: `.env`/`.git/` served over HTTP, and cookies crossing ports on localhost. Review: FK/index passed → stage 2; plan-reading `loops` arithmetic missed → stage 1 again. | Start `02-trace-a-request.md` |
| 2026-09-08/09 | ~3 | *(Row backfilled 2026-09-16 — omitted at the time.)* Module 0.2 B–C: OData service verified live, `capstone/README.md` updated; request-lifecycle diagram through four revisions. **Phase 0 gate attempted, failed** — pool, planner/executor, app-server parsing, kernel socket. All four repaired in discussion. Review: plan `loops` arithmetic passed → stage 2; FK direction reset. | Quiz "logged in" item, then gate retake cold |
| 2026-09-16 | ~1 | **Phase 0 gate passed** on cold retake: full stack recited, three "what breaks" follow-ups (nginx dies / Postgres dies / app `kill -9`). Two defects queued: request stops at the *kernel* when nothing listens; return path doesn't close keep-alive connections. Review: "logged in" passed → 2, FK direction passed cold (verified with live `EXPLAIN ANALYZE`) → 2. **Phase 1 open.** | Review 3 items, then tutor writes and starts Module 1.1 exercise 01 |
| 2026-09-26 | — | *Course revision, no study.* Student reported too little theory before questions. Changes: every exercise section now opens with a primer (1.1 rewritten as the template); questions labelled 🔮 guess / ✅ check; signposts before question runs; student questions answered when asked; grading on substance, with gate rubric written up front; review queue limited to taught, on-path concepts (two networking items → `final`). Rules in `CLAUDE.md` 3–8. | Answer junction-table question; Primer A, then 1.1 Q2 |
| 2026-12-27 | — | *Course restructured, no study.* Student: pace too slow, format felt like a quiz, wants visuals. Now four milestones (~60 h) built around the voting tracker, sessions as cases on real data, one practical finish line per milestone, no recall test after a break, review ideas tied to the work instead of due dates. Added `visuals/`, `make votes` and case 1. Module 1.1 stops here; its NULL material returns inside the cases. | Case 1: the parliament with too many seats |
| 2026-12-27 | — | *No study.* Student wants to set up and run the whole backend themselves. Added case 0: Docker by hand. Phone use discussed: visuals and short SQL; setup on the Mac. | Case 0: start the database yourself |
