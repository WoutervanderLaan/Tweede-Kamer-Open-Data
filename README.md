# Backend Engineering Course — Tweede Kamer Open Data

A self-directed backend course for a frontend engineer, taught session by
session by Claude Code acting as tutor. One capstone — a voting tracker built
on the Dutch parliament's open-data API — carried from raw SQL through to a
deployed, monitored service.

Four milestones, about 60 hours: **real votes → your database → your API →
live.** Each session is one case of 45–60 minutes: a puzzle from real data, a
visual that explains the idea, and code you write to crack it. The tutor
doesn't write the solutions.

## Start a session

Open Claude Code in this repo and type:

```
/course
```

It picks up where you left off, however long ago that was. `/course end` closes
a session; `/course status` just says where you stand.

## The environment

Requires Docker Desktop or OrbStack, and Node 18+ for loading votes.

```sh
make up        # Postgres 17 + Redis 7; first boot seeds ~6.5M rows (takes minutes)
make status    # postgres "(healthy)" = seeded and ready
make votes     # load real motions and votes
make votes-psql  # query them
make psql      # into the practice db (gym)
make           # all commands
```

Three databases: **votes** (real data from the parliament), **gym** (seeded
practice data, big enough that bad queries visibly hurt) and **capstone**,
empty until you design its schema in milestone 2.
Port clash? `cp .env.example .env` and edit.

## The files that matter

| File | What |
|---|---|
| `PROGRESS.md` | Where you are, and the next first step |
| `CURRICULUM.md` | The four milestones, their cases and finish lines |
| `milestones/` | Session files (tutor) and your queries and notes |
| `visuals/` | Interactive explainers; open them in a browser |
| `capstone/` | The project brief and, over time, everything you build |
| `REVIEW.md` | Ideas that come back when the project needs them |
| `CLAUDE.md` | How the tutor teaches |
| `tools/`, `db/init/` | Vote loader; practice database schema and seed |
| `phases/` | Archive: your work from before the December 2026 restructure |
