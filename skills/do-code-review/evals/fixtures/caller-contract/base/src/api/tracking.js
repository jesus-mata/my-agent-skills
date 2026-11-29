import { findShipment } from '../store.js';
import { currentStatus } from '../tracking/status.js';
import { timeline } from '../tracking/timeline.js';
import { failure } from './result.js';

export function trackShipment(store, id) {
  try {
    const shipment = findShipment(store, id);
    return {
      ok: true,
      value: {
        id: shipment.id,
        status: currentStatus(shipment),
        events: timeline(shipment).map(({ status, at, location }) => ({ status, at, location })),
      },
    };
  } catch (err) {
    return failure(err);
  }
}
