# Leafbound Reading Room

![Original reading room cover study](site/art/desk.svg)

A fictional independent small-press catalogue of five invented short zines and an actual page-allotment instrument. Every title, description, cover and page count is original fictional demonstration content. There are no real books, authors, reading records, services, orders, downloads or purchase claims.

## The catalogue

| Fictional edition | Synthetic pages |
| --- | ---: |
| [Paper folds](site/book-fold.html) | 11 |
| [A Room of Squares](site/book-room.html) | 19 |
| [Blue Margins](site/book-tide.html) | 27 |
| [Red Register](site/book-mark.html) | 8 |
| [The Quiet Orbit](site/book-orbit.html) | 16 |

Browse [Home](site/index.html), [Catalogue](site/catalogue.html), [Allotment](site/bench.html), [Studio method](site/studio.html) and [Privacy / limits](site/privacy.html). The [model](docs/MODEL.md), [art direction](docs/DESIGN.md), [accessibility](docs/ACCESSIBILITY.md) and [verification](docs/TESTING.md) explain design choices and tested behavior. [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), and [Support](SUPPORT.md) describe project boundaries.

## Actual allotment instrument

Choose an ordered subset of the five invented titles; no duplicates. Native add, remove and move earlier/later controls modify only the draft. Daily pages range from 4–30 inclusive and horizon from 1–14 days inclusive. Apply computes contiguous inclusive page ranges for the actual selected titles in order. The schedule neither invents pages nor assigns more than the daily budget. Remaining ranges are displayed separately, not silently discarded. The receipts report selected, allocated, unallocated pages, completed titles, used days and applied capacity.

```text
unique ordered draft / daily limit / number of days
                         ↓ Apply
                normalize and snapshot
                         ↓
    consume next unassigned page in shelf order
    up to remaining daily budget or end of title
                         ↓
              exact inclusive page slices
                   ↙                ↘
              day schedule       explicit remainder
              totals             completed titles
```

Opening shelf Paper folds, A Room of Squares, Blue Margins totals 57 pages. With 12 pages/day over four days: day1 Paper folds 1–11 and Room 1–1; day2 Room 2–13; day3 Room 14–19 and Blue Margins 1–6; day4 Blue Margins 7–18. Allocated 48, unallocated 9 (Blue Margins 19–27), two titles complete. Changing the draft does not change this applied receipt until Apply. Undo restores previous complete applied state; Reset restores the opening preset and clears history. A title detail link opens a one-book preset.

## Run and check

Serve site/ with ordinary static file and ES module MIME types. Node24 `npm test` tests every possible ordered subset (326) × every daily budget (27) × every horizon (14) = 123,228 independent comparisons. The separate oracle flattens original page tokens and chunks by daily capacity, then reconstructs exact contiguous slices and remainder. It compares complete output arrays, all totals, completed title counts and used days. The browser fixture tests real schedule rows, actual local table overflow, draft/reorder, keyboard and touch/pointer Apply, remove/empty/Undo/Reset, title preset, all page images, four widths and two motion settings. Candidate, hosted and direct verification results are recorded below.

No dependencies at runtime, no personally identifying or actual reading history, no external runtime, audio, real books or transactions. No license, package or release grant asserted.

## Verified publication evidence — 29 December 2026 UTC

- [Live catalogue](https://brajesh31-dev.github.io/leafbound-reading-room/) and [page-allotment bench](https://brajesh31-dev.github.io/leafbound-reading-room/bench.html), [source checkpoint](https://github.com/brajesh31-dev/leafbound-reading-room/commit/49df2a97da65d2a5ddd242381efa6f21dfccbf1f), 41 tracked files and seven original SVGs. [Pages verification and deployment](https://github.com/brajesh31-dev/leafbound-reading-room/actions/runs/52487469532) passed the model and eight actual browser journeys. The exhaustive page-token oracle passed 123,228 combinations; an independent root check of the actual published model compared all 123,228 combinations using absolute range intersections rather than the allocator or token grouping, matching every row, remainder and total. No local filesystem browser execution is asserted.
- Direct public browser default 57 selected / 48 allocated / 9 unallocated; exact six rows: day 1 Paper folds 1–11 and Room 1–1, day 2 Room 2–13, day 3 Room 14–19 and Blue Margins 1–6, day 4 Blue Margins 7–18. Reorder Blue Margins earlier, add Red Register and keyboard Home on daily limit/horizon left applied state unchanged until Apply: 65 selected, 4 allocated, 61 remainder, one page range Paper folds 1–4, remaining Paper folds 5–11, Blue Margins 1–27, Room 1–19, Red Register 1–8. Removing all and Apply produced zero selected and no rows; Undo and Reset restored their exact prior states. All five catalogue covers loaded. The Quiet Orbit detail's actual link opened a one-title preset 16/16 allocated, zero remainder, rows 1–12 and 13–16. End on both ranges and Apply produced a single day-1 range 1–16 with 30 pages/day and 14-day horizon, showing one day used. Observed desktop had no horizontal document overflow or app-origin console errors.
- [CodeQL](https://github.com/brajesh31-dev/leafbound-reading-room/actions/runs/52487469565) passed, actual 4/4 JS and 2/2 Actions scanned and results uploaded. Four GitHub security lists showed zero open alerts; main only, zero open PRs/issues at inspection. These are observed results, not a future security guarantee. No public package, separate license or release grant asserted.
