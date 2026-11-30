import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createShipment, createStore, getShipment, listShipments, recordScan } from '../src/api/index.js';

test('a new shipment is pending', () => {
  const store = createStore();
  const result = createShipment(store, { id: 'S1', destination: 'Berlin' });
  assert.deepEqual(result, {
    ok: true,
    value: { id: 'S1', destination: 'Berlin', status: 'pending', deliveredAt: null },
  });
});

test('a shipment needs a destination', () => {
  const result = createShipment(createStore(), { id: 'S1' });
  assert.deepEqual(result, { ok: false, error: 'destination is required' });
});

test('a shipment id is used once', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  const result = createShipment(store, { id: 'S1', destination: 'Lyon' });
  assert.equal(result.ok, false);
});

test('a shipment can name its carrier', () => {
  const store = createStore();
  const result = createShipment(store, { id: 'S1', destination: 'Berlin', carrier: 'ups' });
  assert.equal(result.ok, true);
});

test('an unknown carrier is rejected and no shipment is created', () => {
  const store = createStore();
  assert.throws(
    () => createShipment(store, { id: 'S1', destination: 'Berlin', carrier: 'royal-mail' }),
    /unknown carrier: royal-mail/,
  );
  assert.equal(getShipment(store, 'S1').ok, false);
});

test('a scan sets the status', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  recordScan(store, 'S1', { status: 'in_transit', at: 1000, location: 'Hamburg' });
  assert.equal(getShipment(store, 'S1').value.status, 'in_transit');
});

test('an unknown status is rejected', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  const result = recordScan(store, 'S1', { status: 'lost', at: 1000 });
  assert.deepEqual(result, { ok: false, error: 'unknown status: lost' });
});

test('no scan is accepted after delivery', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  recordScan(store, 'S1', { status: 'delivered', at: 5000 });
  const result = recordScan(store, 'S1', { status: 'in_transit', at: 6000 });
  assert.equal(result.ok, false);
  assert.equal(getShipment(store, 'S1').value.deliveredAt, 5000);
});

test('an unknown shipment is reported, not thrown', () => {
  assert.deepEqual(getShipment(createStore(), 'S9'), { ok: false, error: 'no shipment S9' });
});

test('shipments can be listed by status', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  createShipment(store, { id: 'S2', destination: 'Lyon' });
  recordScan(store, 'S2', { status: 'in_transit', at: 1000 });
  const ids = listShipments(store, { status: 'in_transit' }).value.map((shipment) => shipment.id);
  assert.deepEqual(ids, ['S2']);
});
