# Ticket 2 — Order history and Khata settlements

## Recovered Ticket Description

My ticket: Order history sorting and date filter are broken, and Khata settlements corrupt customer balances.

## Source and recovery limitation

This wording was recovered verbatim from the initial user message in the project history for “Ticket 2-Characterize order and ledger bugs.” The complete original GeeksforGeeks prompt was unavailable. This recovered description is not claimed to be the complete original prompt.

## Objective

Sort orders newest first by their real dates, correctly apply inclusive date-picker range boundaries to stored DD/MM/YYYY dates, and process Khata settlement amounts as numbers while rejecting invalid values without corrupting customer balances.

## Implementation summary

Order listing was corrected to sort newest first by date and apply inclusive from/to filters across the stored date format. Settlement handling now normalizes numeric strings and rejects zero, negative, and invalid amounts without mutating customer data.

## Files changed

- `lib/orders.js` (list behavior)
- `lib/dates.js`
- `lib/ledger.js`
- `routes/customers.js`
- `test/orders-ledger.test.js`

## Tests added or updated

`test/orders-ledger.test.js` covers mixed-date sorting and filtering, date normalization, numeric and string settlements, and rejection of zero, negative, and non-numeric amounts. Correct-behavior regression tests were added and characterization tests for corrected behavior were updated.

## Final verification results

Project history records `node --test` passing with 19 tests and no failures. It also records that the original `data/db.json` and `package-lock.json` checksums remained unchanged and that the temporary verification server was stopped. These are results recorded in project history, not a new run for this document.
