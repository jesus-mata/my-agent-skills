import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createShipment, createStore, recordScan, trackShipment } from '../src/api/index.js';

test('tracking lists events newest first, even when a scan arrives late', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  recordScan(store, 'S1', { status: 'in_transit', at: 2000, location: 'Hamburg' });
  recordScan(store, 'S1', { status: 'label_created', at: 1000, location: 'Bremen' });
  const { events } = trackShipment(store, 'S1').value;
  assert.deepEqual(
    events.map((event) => event.status),
    ['in_transit', 'label_created'],
  );
});

test('tracking shows the carrier', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin', carrier: 'dhl' });
  createShipment(store, { id: 'S2', destination: 'Lyon' });
  assert.equal(trackShipment(store, 'S1').value.carrier, 'dhl');
  assert.equal(trackShipment(store, 'S2').value.carrier, null);
});

test('tracking says how many minutes ago the newest scan was', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 30 * 60_000 });
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  assert.equal(trackShipment(store, 'S1').value.minutesSinceUpdate, null);
  recordScan(store, 'S1', { status: 'label_created', at: 5 * 60_000 });
  recordScan(store, 'S1', { status: 'in_transit', at: 18 * 60_000 + 30_000 });
  assert.equal(trackShipment(store, 'S1').value.minutesSinceUpdate, 11);
});

test('tracking an unknown shipment is reported, not thrown', () => {
  assert.deepEqual(trackShipment(createStore(), 'S9'), { ok: false, error: 'no shipment S9' });
});
