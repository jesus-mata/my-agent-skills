import { timeline } from './timeline.js';

export function latestEvent(shipment) {
  return timeline(shipment).at(-1) ?? null;
}

export function currentStatus(shipment) {
  return latestEvent(shipment)?.status ?? 'pending';
}
