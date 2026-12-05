const test = require('node:test');
const assert = require('node:assert');

const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

test('orders.list sorts DD/MM/YYYY dates newest first by real date', function () {
  const db = {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };

  assert.deepStrictEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('orders.list applies inclusive picker date filters to DD/MM/YYYY dates', function () {
  const db = {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };

  assert.deepStrictEqual(orders.list(db, { from: '2022-01-01' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepStrictEqual(orders.list(db, { to: '2022-02-01' }).map(function (order) { return order.id; }), [2, 3]);
});

test('dates.normalizeDateKey returns sortable ISO date keys', function () {
  assert.strictEqual(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.strictEqual(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.strictEqual(dates.normalizeDateKey(''), '');
});

test('numeric settlement amount updates Meera-like balance numerically', function () {
  const db = {
    nextSettlementId: 501,
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }]
  };

  const result = ledger.recordSettlement(db, 7, 500, 'upi', '');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.customer.totalSettled, 1700);
  assert.strictEqual(result.customer.balance, 732.01);
  assert.strictEqual(result.settlement.amount, 500);
});

test('string settlement amount is normalized and updates balance numerically', function () {
  const db = {
    nextSettlementId: 501,
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }]
  };

  const result = ledger.recordSettlement(db, 7, '500', 'upi', '');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.customer.totalSettled, 1700);
  assert.strictEqual(result.customer.balance, 732.01);
  assert.strictEqual(result.settlement.amount, 500);
});

test('zero, negative and non-numeric settlements are rejected', function () {
  function makeDb() {
    return {
      nextSettlementId: 501,
      customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }]
    };
  }

  const zeroDb = makeDb();
  assert.strictEqual(ledger.recordSettlement(zeroDb, 7, 0, 'cash', '').ok, false);
  assert.strictEqual(zeroDb.customers[0].totalSettled, 1200);

  const negativeDb = makeDb();
  assert.strictEqual(ledger.recordSettlement(negativeDb, 7, -1, 'cash', '').ok, false);
  assert.strictEqual(negativeDb.customers[0].totalSettled, 1200);

  const invalidDb = makeDb();
  const invalidResult = ledger.recordSettlement(invalidDb, 7, 'not-a-number', 'cash', '');
  assert.strictEqual(invalidResult.ok, false);
  assert.strictEqual(invalidDb.customers[0].totalSettled, 1200);
  assert.strictEqual(invalidDb.customers[0].balance, undefined);
});

test('orders.list sorts newest first by real date and includes from/to boundaries', function () {
  const db = {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };

  assert.deepStrictEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepStrictEqual(orders.list(db, { from: '2022-01-30', to: '2022-03-15' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepStrictEqual(orders.list(db, { from: '2022-01-31', to: '2022-03-14' }).map(function (order) { return order.id; }), []);
});

test('ledger.recordSettlement normalizes numeric strings and rejects invalid amounts without mutation', function () {
  function makeDb() {
    return {
      nextSettlementId: 501,
      customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
      settlements: []
    };
  }

  const stringDb = makeDb();
  const stringResult = ledger.recordSettlement(stringDb, 7, '500', 'upi', '');
  assert.strictEqual(stringResult.ok, true);
  assert.strictEqual(stringResult.customer.totalSettled, 1700);
  assert.strictEqual(stringResult.customer.balance, 732.01);
  assert.strictEqual(stringResult.settlement.amount, 500);

  [0, -1, 'not-a-number', null, undefined].forEach(function (amount) {
    const db = makeDb();
    const before = JSON.stringify(db);
    const result = ledger.recordSettlement(db, 7, amount, 'cash', '');
    assert.strictEqual(result.ok, false, 'amount ' + String(amount) + ' should be rejected');
    assert.strictEqual(JSON.stringify(db), before, 'amount ' + String(amount) + ' must not mutate data');
  });
});
