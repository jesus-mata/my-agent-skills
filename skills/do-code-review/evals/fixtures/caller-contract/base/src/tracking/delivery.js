import { timeline } from './timeline.js';

export function deliveredAt(shipment) {
  return timeline(shipment).find((event) => event.status === 'delivered')?.at ?? null;
}

export function isDelivered(shipment) {
  return deliveredAt(shipment) !== null;
}
