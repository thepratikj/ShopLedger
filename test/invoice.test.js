const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', price: 140, qty: 2, hsn: '0902' },
      { id: 2, name: 'Unpolished Toor Dal 1kg', price: 165, qty: 2, hsn: '0713' }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', price: 640, qty: 1, hsn: '1006' },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', price: 190, qty: 2, hsn: '1512' }
    ]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508' }
    ]
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', price: 140, qty: 1, hsn: '0902' },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', price: 180, qty: 2, hsn: '2106' }
    ]
  }
];

for (const order of orders) {
  test(`invoice figures match checkout for order #${order.id}`, () => {
    const actual = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: actual.subtotal,
        discount: actual.discount,
        taxable: actual.subtotal - actual.discount,
        tax: actual.tax,
        cgst: actual.cgst,
        sgst: actual.sgst,
        total: actual.total,
        rows: actual.rows.map(row => ({
          hsn: row.hsn,
          gstPercent: row.gstPercent,
          line: row.line,
          lineTax: row.lineTax
        }))
      },
      {
        subtotal: checkout.subtotal,
        discount: checkout.discount,
        taxable: checkout.taxable,
        tax: checkout.tax,
        cgst: checkout.cgst,
        sgst: checkout.sgst,
        total: checkout.total,
        rows: checkout.lines.map(line => ({
          hsn: line.hsn,
          gstPercent: line.gstPercent,
          line: line.gross,
          lineTax: line.tax
        }))
      }
    );
  });
}

test('invoice matches checkout totals, coupon cap, and per-line HSN GST', () => {
  const order = orders.find(candidate => candidate.id === 1004);
  const actual = invoice.computeInvoiceFigures(order);
  const checkout = pricing.computeTotals(order.items, order.coupon);

  assert.equal(checkout.discount, 150, 'SAVE10 is capped at ₹150');
  assert.equal(checkout.taxable, 2090, 'taxable amount is subtotal less the capped coupon');
  assert.equal(
    checkout.lines.reduce((sum, line) => sum + line.taxable, 0),
    checkout.taxable,
    'checkout line taxable amounts add up to its taxable amount'
  );
  assert.equal(
    actual.subtotal - actual.discount,
    checkout.taxable,
    'invoice subtotal less its discount matches checkout taxable amount'
  );
  assert.ok(
    invoice.render(order).includes('Invoice Total</td><td class="r">₹' + checkout.total.toFixed(2) + '</td>'),
    'rendered invoice displays checkout final total'
  );
});
