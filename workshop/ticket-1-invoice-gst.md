# Ticket 1 — Invoice totals and GST

## Recovered Ticket Description

My ticket: Invoice total and GST breakdown do not match what the customer was billed.

## Source and recovery limitation

This wording was recovered verbatim from the initial user message in the project history for “Ticket 1 -Characterize and fix invoice totals.” The complete original GeeksforGeeks prompt was unavailable. This recovered description is not claimed to be the complete original prompt.

## Objective

Make invoice calculations agree with checkout for subtotal, coupon discount, taxable amount, HSN-based GST, CGST, SGST, and final total, including the ₹150 coupon cap.

## Implementation summary

Invoice calculations were aligned with checkout pricing. The verified work covered item HSN GST rates, coupon discount application and cap, and matching invoice and checkout totals.

## Files changed

- `lib/invoice.js`
- `test/invoice.test.js`

## Tests added or updated

`test/invoice.test.js` covers representative orders #1001, #1002, #1004, and #1008; checkout and invoice figures; HSN GST; the ₹150 coupon cap; and rendered invoice totals. Characterization assertions were updated where they described the old mismatch.

## Final verification results

Project history records `node --test` passing with 19 tests and no failures after the invoice tests were added. The recorded verification also checked that `data/db.json` and `package-lock.json` checksums remained unchanged. This is the result recorded in project history, not a new run for this document.
