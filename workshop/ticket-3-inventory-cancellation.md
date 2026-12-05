# Ticket 3 — Inventory and order cancellation

## Recovered Ticket Description

My ticket: Cannot sell the last sellable unit in stock, and cancelling an order never restores stock.

## Source and recovery limitation

This wording was recovered verbatim from the initial user message in the project history for “Ticket 3-Fix inventory and cancellation stock.” The complete original GeeksforGeeks prompt was unavailable. This recovered description is not claimed to be the complete original prompt.

## Objective

Allow a customer to buy exactly the remaining sellable quantity, never more, and restore an order's stock exactly once when that order is cancelled.

## Implementation summary

Inventory checks were corrected to allow a purchase equal to remaining sellable stock while still rejecting quantities above it. Cancellation restores reserved order quantities, and repeated cancellation does not restore stock again.

## Files changed

- `lib/inventory.js`
- `lib/orders.js` (cancellation behavior)
- `test/inventory.test.js`

## Tests added or updated

`test/inventory.test.js` covers sellable-stock limits, reservation followed by cancellation, and exactly-once stock restoration. Correct-behavior tests were added, and characterization tests for behavior fixed by the change were updated.

## Final verification results

Project history records `node --test` passing with 19 tests and no failures. It also records that `data/db.json` and `package-lock.json` checksums remained unchanged, and that the temporary server was stopped after isolated-copy verification. These are results recorded in project history, not a new run for this document.
