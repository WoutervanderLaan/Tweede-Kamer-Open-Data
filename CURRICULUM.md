# Curriculum: build the Tweede Kamer voting tracker

**Goal:** be comfortable owning backend work in a full-stack role: design a
schema, write real queries, build an API, deploy it and keep it running. Every
claim of skill is backed by something in this repo.

**The idea:** one project, four milestones, about 60 hours to a live product.
Each milestone ends in something you can look at. Theory shows up when the
project needs it, and you see it before you read it.

| Milestone | You end up with | Hours |
| --- | --- | --- |
| 0. Orientation | ✅ passed 2026-09-16 | done |
| 1. Real votes | A heatmap: which parties vote together? | ~13 |
| 2. Your database | Your own schema, filled by your own Python importer | ~18 |
| 3. Your API | Endpoints a React Native app can call, fast and tested | ~20 |
| 4. Live | A public URL you know how to operate | ~12 |
| Add-ons | Pick what interests you | open |

Hours are estimates. At 2 hours a week this is about 30 weeks; at 5, about 12.
Sessions are 45–60 minutes and each finishes something, so gaps cost nothing.

**What this version gives up** (restructured 2026-12-27; the old plan is in git
history): fewer SQL drills, no window-function module, less on isolation
levels, and auth, Celery and caching are no longer on the main road. SQL still
comes before Django, because the ORM only makes sense once you know what it
writes for you.

---

## Milestone 1: Real votes (~13 h)

You start with real votes, already loaded (`make votes`). You write raw SQL.

| # | The case | What you need to crack it |
| --- | --- | --- |
| 0 | **What did `make up` do?** Start the database by hand, then break it. | Images, containers, volumes, ports |
| 1 | **The parliament with too many seats.** A query says the 150-seat chamber is far bigger. | Joins as threads, NULL with a meaning |
| 2 | **The silent party.** Someone is missing from the list. Who, and why? | LEFT JOIN, ON vs WHERE |
| 3 | **Photo finish.** Find the closest votes of the year. | GROUP BY, `FILTER`, HAVING |
| 4 | **Two totals, both "right".** Same question, different answers. | Group before you join; `count` and NULL |
| 5 | **A roll call.** What changes when MPs vote one by one? | What one row *means* (the grain of a table) |
| 6 | **Rebels.** MPs who voted against their own party. | CTEs: solving a problem in named steps |
| 7–8 | **Who votes together?** Every pair of parties. | Self-joins |
| 9 | **The heatmap.** Your query, drawn. The tutor supplies the renderer. | — |
| 10 | **Your own question** about parliament. | Everything above |

**Visuals:** Docker as a hotel · joins as threads · grouping as sorting post into pigeonholes ·
the self-join as a tournament table.

**Finish line:** the heatmap exists, and you can explain why its numbers are
right. The tutor then hands you one wrong query on this data; you find the bug
and fix it.

## Milestone 2: Your database (~18 h)

The loaded tables mirror somebody else's API. Now you design your own.

- **What's wrong with these tables?** Critique the four you've been using.
- **Design the schema:** keys, foreign keys, nullability as a statement,
  constraints as business rules. Your open puzzle from Phase 0 pays off here:
  why does the API store *vacant* seats as rows?
- **Time:** MPs switch parties. Who belonged where, on the day of the vote?
- **Python for a TypeScript engineer:** `uv`, type hints, dataclasses,
  generators, `with`. Differences, not basics.
- **The importer:** `httpx` + `psycopg`, pagination, upserts. Running it twice
  changes nothing.
- **Transactions:** break it halfway through an import. Then lose an update on
  purpose, in two terminals, and fix it.

**Visuals:** the schema as a living diagram · party membership as a timeline ·
two transactions as two people editing one whiteboard · Python and TypeScript
side by side.

**Finish line:** real data in your own schema through your own importer. Pull
the plug mid-run, run it again, and show the data is still right. Defend three
schema choices the tutor picks.

## Milestone 3: Your API (~20 h)

- **Django over your existing schema:** models, migrations, the admin.
- **The ORM as a translator:** predict the SQL a queryset sends.
- **The N+1 problem:** one page load, hundreds of queries. See it, count it,
  cure it.
- **Contract first:** endpoints, status codes, errors, pagination. You know
  this from the client side; now you make the promises.
- **Django REST Framework:** serializers, viewsets, OpenAPI from
  `drf-spectacular`.
- **Making it fast:** indexes and `EXPLAIN ANALYZE`, on the 5M-row gym
  database where slow *feels* slow.
- **Tests that would have caught it:** `pytest-django`, `assertNumQueries`, CI.

**Visuals:** the B-tree as a library's signposts, walked step by step · your
own query plans drawn as trees · N+1 as one trip to the shop per ingredient ·
a request travelling through Django.

**Finish line:** a small client (yours, or `curl`) shows a party's record from
your API with a constant number of queries. The tutor plants one slow endpoint;
you find it from the plan and fix it.

## Milestone 4: Live (~12 h)

- **Docker:** a production image, layer by layer; gunicorn workers.
- **Config and secrets** from the environment.
- **Deploy** to Fly.io with managed Postgres and TLS. Migrations on deploy.
- **Fresh data:** the importer on a simple daily schedule.
- **Seeing inside:** structured logs with request IDs, Sentry, health checks.
- **Backups:** restore one, or it doesn't count.

**Visuals:** image layers as transparent sheets · your live system as a map,
where you switch parts off and see what breaks · a zero-downtime migration as
swapping a bridge while cars drive.

**Finish line:** it's live. The tutor breaks one thing in it; you find out
what from your logs, and recover. Then: what happens when each process dies?

---

## Add-ons (after milestone 4, in any order)

Each is 3–8 hours and extends the live product.

- **Accounts and auth:** followed motions; sessions vs tokens, refresh, CSRF
  vs CORS, token storage in React Native.
- **Background jobs:** Celery + Redis; kill the worker mid-task.
- **Caching:** HTTP caching first, then Redis; invalidation, stampedes,
  throttling.
- **SQL deep end:** window functions, isolation levels, `LATERAL`, more plans.
- **Reading:** *Designing Data-Intensive Applications*, chapters matched to
  what you built.

**Not before milestone 4 is live:** GraphQL, microservices, Kubernetes, gRPC.

---

## Tooling

Industry-standard choices, cross-checked against
[Amsterdam/aapp_api_services](https://github.com/Amsterdam/aapp_api_services):

| Purpose | This course | Reference repo | Note |
| --- | --- | --- | --- |
| Packaging | `uv` | `uv` | |
| Lint/format | `ruff` | `ruff` | |
| Types | `mypy` + `django-stubs` | — | typing is your strength, use it |
| Tests | `pytest` + `pytest-django` | same | |
| Factories | `model-bakery` | `model-bakery` | |
| Postgres driver | `psycopg` (v3) | `psycopg2` | v3 is current |
| HTTP client | `httpx` | — | `requests` is what you'll see at work |
| Framework | Django + DRF | Django + DRF | |
| OpenAPI | `drf-spectacular` | same | |
| JWT (add-on) | `djangorestframework-simplejwt` | same | |
| Cache (add-on) | `django-redis` | same | |
| Jobs (add-on) | Celery + Redis | — (Azure equivalents) | |
| Logging | `structlog` | Azure OpenTelemetry | same role |
| Errors | Sentry | Azure App Insights | same role |
| Serving | gunicorn + whitenoise | gunicorn | |
| Config | `django-environ` | — | |
| Hooks | `pre-commit` | same | |
| Runtime | Python 3.13+, Postgres 17, Redis 7 | Python 3.14 | |
| Course tooling | Node 18+ scripts in `tools/` | — | tutor-written, no dependencies; not part of the product |
