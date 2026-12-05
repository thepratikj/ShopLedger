'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var once = require('node:events').once;
var express = require('express');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');
var store = require('../lib/store');

test('REGRESSION: check allows purchasing the last sellable unit', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects quantities above sellable stock and allows zero', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('REGRESSION: check permits the one unreserved unit from stock 4', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.equal(inventory.getSellableStock(products[0]), 1);
  assert.equal(inventory.check(products, [{ id: 1, qty: 1 }]).ok, true);
});

test('REGRESSION: cancelling a pending order restores its stock', function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 10, stock: 4, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  // Same line item fields and shape created by routes/orders.js.
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 }];

  var before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, { status: 'pending', items: items, total: 10 });
  assert.equal(orders.cancel(db, order.id, 'test cancellation').ok, true);
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 4, reserved: 0 },
    afterReserve: { stock: 3, reserved: 0 },
    afterCancel: { stock: 4, reserved: 0 }
  });
});

test('FIX: check allows exactly the remaining sellable quantity, but never more', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('FIX: cancelling a pending order restores stock exactly once', function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 10, stock: 4, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 }];
  inventory.reserve(db.products, items);
  var order = orders.add(db, { status: 'pending', items: items, total: 10 });

  assert.equal(product.stock, 3);
  assert.equal(orders.cancel(db, order.id, 'test cancellation').ok, true);
  assert.equal(product.stock, 4);
  assert.deepEqual(orders.cancel(db, order.id, 'duplicate cancellation'), {
    ok: false,
    error: 'Order #' + order.id + ' is already cancelled'
  });
  assert.equal(product.stock, 4);
});

test('EDGE BEHAVIOUR: order route normalizes zero and negative quantities to one', async function () {
  var product = { id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 10, stock: 3, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [], auditLog: [] };
  var originalRead = store.read;
  var originalWrite = store.write;
  var originalAppendAudit = store.appendAudit;
  var server;

  store.read = function () { return db; };
  store.write = function () {};
  store.appendAudit = function () {};

  try {
    var app = express();
    app.use(express.json());
    app.use('/api', require('../routes/orders'));
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    var baseUrl = 'http://127.0.0.1:' + server.address().port;

    for (var i = 0; i < [0, -2].length; i++) {
      var response = await fetch(baseUrl + '/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items: [{ id: 1, qty: [0, -2][i] }] })
      });
      var order = await response.json();

      assert.equal(response.status, 201);
      assert.equal(order.items[0].qty, 1);
    }

    assert.equal(product.stock, 1);
  } finally {
    if (server && server.listening) {
      await new Promise(function (resolve, reject) {
        server.close(function (error) {
          if (error) reject(error);
          else resolve();
        });
      });
    }
    store.read = originalRead;
    store.write = originalWrite;
    store.appendAudit = originalAppendAudit;
  }
});

test('EDGE BEHAVIOUR: repeated reserve calls deduct the same quantity repeatedly', function () {
  var product = { id: 1, stock: 5, reserved: 0 };
  var items = [{ id: 1, qty: 1 }];

  inventory.reserve([product], items);
  inventory.reserve([product], items);

  assert.equal(product.stock, 3);
});

test('EDGE BEHAVIOUR: cancelling an already-cancelled order leaves inventory unchanged', function () {
  var product = { id: 1, stock: 4, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  var order = orders.add(db, { status: 'cancelled', items: [{ id: 1, qty: 2 }] });

  assert.deepEqual(orders.cancel(db, order.id, 'repeat cancellation'), {
    ok: false,
    error: 'Order #' + order.id + ' is already cancelled'
  });
  assert.equal(product.stock, 4);
});

test('EDGE BEHAVIOUR: cancellation succeeds but skips a missing product', function () {
  var db = { products: [], orders: [], nextOrderId: 1001, customers: [] };
  var order = orders.add(db, { status: 'pending', items: [{ id: 99, qty: 2 }] });

  var result = orders.cancel(db, order.id, 'product was removed');

  assert.equal(result.ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(db.products, []);
});

test('EDGE BEHAVIOUR: cancelling an order without a prior reservation adds its quantity to stock', function () {
  var product = { id: 1, stock: 4, reserved: 0 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  var order = orders.add(db, { status: 'pending', items: [{ id: 1, qty: 2 }] });

  assert.equal(orders.cancel(db, order.id, 'no reservation was made').ok, true);
  assert.equal(product.stock, 6);
});

test('EDGE BEHAVIOUR: normal cancellation restores exactly the quantity deducted by reserve', function () {
  var product = { id: 1, stock: 10, reserved: 2 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [] };
  var items = [{ id: 1, sku: 'W-1', name: 'Widget', hsn: '1234', price: 10, qty: 3 }];
  var stockBefore = product.stock;

  inventory.reserve(db.products, items);
  var stockAfterReserve = product.stock;
  var order = orders.add(db, { status: 'pending', items: items, total: 30 });
  assert.equal(orders.cancel(db, order.id, 'restore three units').ok, true);

  assert.equal(stockBefore - stockAfterReserve, 3);
  assert.equal(product.stock - stockAfterReserve, 3);
  assert.equal(product.stock, stockBefore);
  assert.equal(product.reserved, 2);
});
