# parcel-tracker

Keeps track of shipments and the scans carriers report for them. Everything lives in memory, in a store made by `createStore()`. Timestamps are integer milliseconds since the epoch.

The public entry points are the handlers exported from `src/api/index.js` (see `exports` in `package.json`):

- `createShipment(store, { id, destination })`
- `recordScan(store, id, { status, at, location })`
- `getShipment(store, id)` and `listShipments(store, { status })`
- `trackShipment(store, id)`: the shipment's status and its scans, for the customer tracking page
- `exportShipments(store)`: every shipment as CSV
- `importShipments(store, csv)`: loads shipments from a CSV written by `exportShipments`

Every handler returns `{ ok: true, value }` or `{ ok: false, error }`. The modules under `src/tracking` and `src/transfer` are internal.

A shipment's status is the status of its most recent scan, or `pending` before the first one. Scans can arrive late, so the order they are recorded in says nothing; their `at` does. `delivered` is final: no scan is accepted after it.

Run the tests with `npm test`. There is nothing to install.
