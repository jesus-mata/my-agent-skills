import { STATUSES } from './constants.js';
import { NotFoundError, ValidationError } from './errors.js';

export function createStore() {
  return { shipments: new Map() };
}

export function addShipment(store, { id, destination, carrier = null }) {
  if (store.shipments.has(id)) {
    throw new ValidationError(`shipment ${id} already exists`);
  }
  const shipment = { id, destination, carrier, events: [] };
  store.shipments.set(id, shipment);
  return shipment;
}

export function findShipment(store, id) {
  const shipment = store.shipments.get(id);
  if (!shipment) {
    throw new NotFoundError(`no shipment ${id}`);
  }
  return shipment;
}

export function allShipments(store) {
  return [...store.shipments.values()];
}

export function recordEvent(store, id, { status, at, location = null }) {
  const shipment = findShipment(store, id);
  if (!STATUSES.includes(status)) {
    throw new ValidationError(`unknown status: ${status}`);
  }
  if (!Number.isInteger(at)) {
    throw new ValidationError('at must be a timestamp in milliseconds');
  }
  if (shipment.events.some((event) => event.status === 'delivered')) {
    throw new ValidationError(`shipment ${id} is already delivered`);
  }
  shipment.events.push({ status, at, location });
  return shipment;
}
