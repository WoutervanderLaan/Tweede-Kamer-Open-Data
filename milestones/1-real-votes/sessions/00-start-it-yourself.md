# Case 0: What did `make up` actually do?

*45–60 minutes, on your Mac, with Docker Desktop or OrbStack running. Best
done at a keyboard, not on a phone.*

## The case

`make up` is one word, and suddenly there's a database. Where is it? What's
stored where? What happens to your data when you switch it off? Today you run
it without the shortcut, then break it on purpose.

## See it

Picture a **hotel**.

```mermaid
flowchart LR
    You(["your Mac<br>(the street)"])
    subgraph hotel["Docker (the hotel)"]
        direction TB
        room["postgres container<br>(a room, furnished from<br>the postgres:17 floor plan)"]
        locker[("pgdata volume<br>(a locker in the basement)")]
        room -- "keeps its data in" --> locker
    end
    You -- "door 5432 → room's door 5432" --> room
```

| Docker word | In the hotel | What it means |
| --- | --- | --- |
| image | the floor plan | a read-only template, `postgres:17` |
| container | a room built from it | a running copy; throw it away freely |
| volume | your locker in the basement | storage that outlives the room |
| port mapping | the street door number | how your Mac reaches inside |

**Where the picture breaks:** a container isn't a small computer of its own.
It's an ordinary process (remember your Python server?) that can only see its
own corner of the machine. On a Mac, Docker also runs one hidden Linux virtual
machine for all of them to live in.

## Build

Type the commands yourself; skip `make` today. Notes are optional, in
`notes/00-start-it-yourself.md`.

**1. Read the floor plan.** Open `docker-compose.yml`. For each block under
`postgres`, say which part of the hotel it is. Some lines won't fit the
picture. Ask about any you like.

**2. Open the hotel.**

```sh
docker compose up -d
docker compose ps
docker compose logs postgres
```

Find the line in the logs that says whether Postgres set up a new database or
found an old one. Which did you get, and why?

**3. Go inside.**

```sh
docker compose exec postgres psql -U student -d gym
```

Read that command from left to right: who is running what, where? Then, inside
`psql`, make a table of your own with anything in it.

**4. Demolish the room.**

```sh
docker compose down
docker ps -a
docker volume ls
docker compose up -d
```

Before the last command, make a bet: is your table still there? Go and look.

**5. Break it.** Redis already has door 6379. Ask Postgres to use it too:

```sh
POSTGRES_PORT=6379 docker compose up -d
```

Read the error, say what it means in hotel terms, and fix it. Then check with
`docker compose ps` that both rooms are open.

> **Careful:** `docker compose down -v` also empties the lockers. That's what
> `make reset` does. Nothing here is precious yet (the seed rebuilds in a few
> minutes), but it's the one flag to stop and think about.

**6. Read the shortcuts.** Open the `Makefile`. You should now be able to say
what `up`, `down`, `psql` and `reset` do.

## Keep it

One sentence: what's the difference between a container and a volume?

**Next case:** a parliament with far too many seats.
