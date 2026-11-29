import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createShipment,
  createStore,
  exportShipments,
  getShipment,
  importShipments,
  recordScan,
} from '../src/api/index.js';

test('the export has a header and one row per shipment', () => {
  const store = createStore();
  createShipment(store, { id: 'S1', destination: 'Berlin', carrier: 'dhl' });
  createShipment(store, { id: 'S2', destination: 'Lyon, FR' });
  recordScan(store, 'S1', { status: 'in_transit', at: 1000 });
  assert.equal(
    exportShipments(store).value,
    'id,carrier,destination,status,updated_at\nS1,dhl,Berlin,in_transit,1000\nS2,,"Lyon, FR",,\n',
  );
});

test('a CSV export can be imported', () => {
  const store = createStore();
  const csv = 'id,destination,status,updated_at\nS1,Berlin,in_transit,1000\nS2,"Lyon, FR",,\n';
  assert.deepEqual(importShipments(store, csv), { ok: true, value: { imported: 2 } });
  assert.equal(getShipment(store, 'S1').value.status, 'in_transit');
  assert.equal(getShipment(store, 'S2').value.destination, 'Lyon, FR');
});
