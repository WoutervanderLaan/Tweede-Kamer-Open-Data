# Case 1: The parliament with too many seats

*45–60 minutes. You'll need `make up`, then `make votes`; start that load
first, since it can take a few minutes.*

## The case

The Tweede Kamer has 150 seats. A colleague wants to put that number on a
dashboard, next to some voting stats, and writes this:

```sql
SELECT sum(p.seats)
FROM parties p
JOIN votes v ON v.party_id = p.id;
```

Run it (`make votes-psql`). No error, no warning, and a chamber that wouldn't
fit in the building. **Where do all those seats come from?**

## See it

Open [`visuals/joins-are-threads.html`](../../../visuals/joins-are-threads.html)
(`open visuals/joins-are-threads.html`). It's a library, not a parliament, but
it has the same disease.

- In **Tie**, find the book that appears three times. Find the one that
  disappeared.
- In **Swell**, hand loans around until `sum(copies)` is as high as you can
  get it. What are you really adding up?

The picture to keep: **a join ties threads, and the result has one row per
thread.** Whatever is written on the card gets repeated on every thread that
leaves it.

## Build

Put your queries in `queries/01-too-many-seats.sql`.

**1. Crack it.** Look at one party before you look at all of them. How many
threads leave its card? Write the query that proves it.

**2. Get to 150.** Now write a query that gives the number the colleague
wanted. If you land above 150, look at the parties themselves
(`SELECT * FROM parties;`) and at what the columns mean (`\d+ parties`). Not
every party in this table is still in the chamber.

<details><summary>One thing you need for step 2: how to ask about NULL</summary>

NULL means "no value here". In the library, a loan with an empty `returned_on`
is a book that's still out; the emptiness *is* the information. You can't find
it with `= NULL`: comparing anything to "no value" gives "unknown", never
true. SQL has a separate phrase for it:

```sql
SELECT * FROM loans WHERE returned_on IS NULL;   -- still out
```

</details>

**3. Follow one motion.** Find a motion on something you care about:

```sql
SELECT id, submitted_on, subject FROM motions
WHERE subject ILIKE '%fiets%' LIMIT 20;
```

Then show how each party voted on it: party name, choice, seats. You'll go
from `motions` through `decisions` to `votes`, tying threads twice. Some
motions never got a vote; if yours comes back empty, that's an answer too. Try
another.

**Time left?** Add up the seats for and against your motion. Did it pass?

## Your open question, answered

In September you said `playlist_tracks` felt unintuitive. The blue section of
the visual is the answer: a playlist has many tracks *and* a track is on many
playlists, so the connection can't live on either card. Each row in
`playlist_tracks` **is** a piece of string, tied to one playlist and one track.
Its `position` belongs to the string, because a track is third *on that
playlist*, not third in general.

`votes` is made of string too. What are its two ends?

## Keep it

One sentence, in your own words, at the top of your queries file: why was the
number too big?

**Next case:** someone is missing from a list of parties, and the query looks
perfectly fine.

---

*For the tutor. Cracked when: they show that a party's row repeats once per
vote, and the fix sums `parties` without the join (or before it) for active
parties only. `DISTINCT` is the tempting wrong fix: `sum(DISTINCT seats)` adds
two equal-sized parties once. Let them try it, and let the total show it.
Check the numbers against the loaded data before the session.*
