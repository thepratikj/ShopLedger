# ShopLedger Workshop Tickets

This folder documents three ShopLedger workshop tickets and the changes made for each. The recovered ticket descriptions below are the exact descriptions available in project history. The complete original GeeksforGeeks prompts were unavailable, so these descriptions are not presented as complete original prompts.

## Tickets

1. [Invoice total and GST breakdown](ticket-1-invoice-gst.md) — align invoice figures with checkout pricing, including HSN-based GST and coupon discounts.
2. [Order history and Khata settlements](ticket-2-orders-ledger.md) — sort and filter dates correctly and handle settlement amounts numerically.
3. [Inventory and cancellation](ticket-3-inventory-cancellation.md) — allow purchase of the last sellable unit and restore stock exactly once on cancellation.

## Run all tests

From the repository root, run:

```sh
node --test
```

The project uses Node.js's built-in test runner. No additional test framework is required.
