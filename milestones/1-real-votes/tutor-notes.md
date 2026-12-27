# ⚠️ Tutor notes: spoilers for the cases

**Wouter: don't read this one.** It gives away the answers.

Checked on the live API, 2026-12-27, default load (motions since 2025-12-01):
60 parties, 6,046 motions, 11,736 decisions, 94,271 votes, ~70 seconds. The
numbers grow over time, so re-check them on the student's own database.

- **Case 1:** the colleague's query gives 876,624. Active parties
  (`active_until IS NULL`) sum to exactly 150. All parties sum to 189
  (GroenLinks-PvdA and NSC keep their old seat counts). `sum(DISTINCT seats)`
  gives 132 over all parties: the tempting wrong fix, visibly wrong.
  Cracked when they show that a party's row repeats once per vote, and sum
  `parties` without the join, active parties only. If they reach for
  `DISTINCT`, let them; the total shows why it fails.
- **Case 2:** 50PLUS exists twice. The active row (2 seats, from 2025-11-12)
  has zero votes; all its votes hang on the *old* row (inactive since 2021, 0
  seats). An error in the official data. An active-parties join loses them
  silently.
- **Also in the data:** GroenLinks-PvdA ended 2026-06-10 and PRO started
  2026-06-09, with 20 seats each. PRO has votes on motions submitted before it
  existed (submitted earlier, voted on later).
- **Case 3:** 5 show-of-hands votes ended in a tie, 10 had a margin of 1.
- **Case 5:** 42 roll-call decisions. There, `votes.seats` holds the *party's*
  size on every MP's row, so summing it is badly wrong.
- **Case 6:** only 3 party splits in roll calls. Few, but real; load a longer
  period (`make votes SINCE=...`) if more are wanted.
- Show-of-hands votes add up to 150 seats (149 in 21 of them).
- 774 motions have no recorded vote. No motion has more than one voted
  decision.
