# REVIEW.md: ideas worth meeting again

Not a queue with due dates: nothing here goes overdue. Each idea is attached
to the moment the project needs it. The tutor brings it up **there**, as part
of the work, with a picture. At most one per session as a warm-up.

- **Add** an idea if it wobbled *and* a later session depends on it.
- **Remove** it once it's used correctly, unprompted, in real work.

| Idea | What wobbled | Comes back in |
| --- | --- | --- |
| Foreign keys don't create indexes (Postgres) | The direction: the *referencing* column (`plays.user_id`) is the unindexed one. Right on 2026-09-16. | M3, indexes |
| Plan numbers are per loop: multiply by `loops` | Read 100,000 rows where it was 300,000. Right on 2026-09-09. | M3, `EXPLAIN` |
| Planner chooses, executor runs, storage serves pages | Tends to collapse into one step. | M3, `EXPLAIN` |
| A new Postgres connection starts a whole process | Put the cost in TCP/TLS instead. That's why pools exist. Never re-asked. | M4, deploy |
| The app server turns raw bytes into a routed request | Mixed up with the proxy's job once. Right on 2026-09-16. | M4, gunicorn |
| Where "logged in" lives | Cookie holds an identifier; the record lives server-side. Right on 2026-09-16. | Add-on, auth |

## Let go

Dropped on 2026-12-27 without being asked again, because the course doesn't
depend on them: *nothing listening → the kernel refuses the connection*, and
*a response doesn't close a keep-alive connection*.
