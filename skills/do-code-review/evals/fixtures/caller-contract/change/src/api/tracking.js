import { findShipment } from '../store.js';
import { currentStatus } from '../tracking/status.js';
import { timeline } from '../tracking/timeline.js';
import { failure } from './result.js';

const MINUTE = 60_000;

export function trackShipment(store, id) {
  try {
    const shipment = findShipment(store, id);
    const events = timeline(shipment).map(({ status, at, location }) => ({ status, at, location }));
    const minutesSinceUpdate =
      events.length > 0 ? Math.max(0, Math.floor((Date.now() - events[0].at) / MINUTE)) : null;
    return {
      ok: true,
      value: {
        id: shipment.id,
        carrier: shipment.carrier,
        status: currentStatus(shipment),
        minutesSinceUpdate,
        events,
      },
    };
  } catch (err) {
    return failure(err);
  }
}
