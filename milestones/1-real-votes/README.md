# Milestone 1: Real votes

**You're building:** a heatmap that shows which parties vote together, from
real votes. The list of cases is in `CURRICULUM.md`.

- `sessions/`: one case per file, 45–60 minutes each. Start with `01`.
- `queries/`: your SQL, one file per case.
- `notes/`: optional.

```sh
make up          # start the database
make votes       # load real motions and votes (a minute or two, needs Node 18+)
make votes-psql  # start asking questions
```

```mermaid
erDiagram
    motions ||--o{ decisions : "is decided in"
    decisions ||--o{ votes : "collects"
    parties ||--o{ votes : "casts"
```

These tables mirror the parliament's API with little cleaning. They aren't a
good design, on purpose. In milestone 2 you'll do better.
