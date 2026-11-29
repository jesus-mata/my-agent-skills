import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createShipment, createStore, recordScan, trackShipment } from '../src/api/index.js';

test('tracking lists events oldest first, even when a scan arrives late', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin' });
  recordScan(store, 'S1', { status: 'in_transit', at: 2000, location: 'Hamburg' });
  recordScan(store, 'S1', { status: 'label_created', at: 1000, location: 'Bremen' });
  const { events } = trackShipment(store, 'S1').value;
  assert.deepEqual(
    events.map((event) => event.status),
    ['label_created', 'in_transit'],
  );
});

test('tracking an unknown shipment is reported, not thrown', () => {
  assert.deepEqual(trackShipment(createStore(), 'S9'), { ok: false, error: 'no shipment S9' });
});
