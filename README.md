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

Serve site/ with ordinary static file and ES module MIME types. Node24 `npm test` tests every possible ordered subset (326) × every daily budget (27) × every horizon (14) = 123,228 independent comparisons. The separate oracle flattens original page tokens and chunks by daily capacity, then reconstructs exact contiguous slices and remainder. It compares complete output arrays, all totals, completed title counts and used days. The browser fixture tests real schedule rows, actual local table overflow, draft/reorder, keyboard and touch/pointer Apply, remove/empty/Undo/Reset, title preset, all page images, four widths and two motion settings. Candidate tests passed in memory; hosted and live outcomes remain pending until observed.

No dependencies at runtime, no personally identifying or actual reading history, no external runtime, audio, real books or transactions. No license, package or release grant asserted.
