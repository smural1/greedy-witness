# Greedy Witness

Find three jobs that make a simple scheduler take one booking when it could have taken two. The rule alternates between the earliest start and the shortest job.

For example, take a job from 08:00 to 12:00 and two jobs from 09:00 to 10:00 and 11:00 to 12:00. The earliest-start rule picks the four-hour job and blocks both others. You can fit the two short jobs together. With only two jobs, they either overlap (pick one) or they don't (pick both), so a smaller witness is impossible.

[Play Greedy Witness](https://smural1.github.io/greedy-witness/) or open `index.html`. All players get the same board for a UTC day. Jobs touching at an endpoint don't overlap. Progress stays in browser storage when available; the puzzle still works if storage is unavailable.

```sh
node --test scheduling.test.cjs
```

The test checks every board and every subset against an independent earliest-finish solver. It also checks that damaged or inaccessible browser progress doesn't stop a puzzle from loading or solving.
