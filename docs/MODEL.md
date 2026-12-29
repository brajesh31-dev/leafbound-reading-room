# Contiguous page allocation

## Synthetic domain

Five immutable invented titles and counts: fold11, room19, tide27, mark8, orbit16. Valid draft order is a unique ordered subset, including empty; normalize filters unrecognized keys and deduplicates in first-occurrence order. Daily capacity is an integer 4–30 and horizon an integer 1–14, rounded and clamped with nonfinite fallbacks. These are toy page counts, not a real reading tracker or published books.

## Allocation

Maintain a current title index and next unassigned page (initially one). For a day, start with the daily limit. While capacity remains and the title index is valid, compute end=min(title length, next+remaining daily capacity−1). Record {day,id,start,end,count=end−start+1}, advance next to end+1 and decrement daily capacity by count. If the title ends, increment completed titles and move to the next title at page one. Stop after all selected pages or the last allowed day. Every unallocated remainder begins exactly at the next unused page in the current title; subsequent titles remain complete unallocated ranges.

Slices stay in selected order; each page appears at most once, and the remainder is disjoint. Allocated plus unallocated equals total selected. Days used is last actual nonempty day, or zero on empty selection. A day never exceeds capacity; no zero-length slice or phantom page/day. A complete title has every page assigned by the horizon, not proof that a person read it.

## State

Apply only changes complete normalized state; it saves previous state to a history stack up to 32 entries. Undo restores previous applied state and Reset restores the initial preset. The state getter copies its order array; draft additions/removals/reordering do not mutate applied state. URL hash can select a known title for a one-book initial shelf. No selected records are persisted.

## Independent reference test

Enumerate all 326 ordered subsets of the five unique identifiers (empty included), every daily capacity 4..30 and every horizon 1..14. For each, create an independent flattened list of every selected (title,page) token, slice the first budget×days tokens as allocated, chunk them by daily limit, and group contiguous tokens by title within each daily chunk. Independently group all remaining tokens, compute total and completed title count via final-page presence, and derive used days from ceiling(allocated/budget). Compare exact per-row metadata and all remaining ranges and totals. The actual model iterates book ranges rather than flattening tokens. All 123,228 settings passed candidate V8 evaluation. No actual reading records, user profiles, sales, or external data.
