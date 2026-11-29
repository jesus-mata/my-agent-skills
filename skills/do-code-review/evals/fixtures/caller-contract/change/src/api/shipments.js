import { ValidationError } from '../errors.js';
import { addShipment, allShipments, findShipment, recordEvent } from '../store.js';
import { deliveredAt } from '../tracking/delivery.js';
import { currentStatus } from '../tracking/status.js';
import { failure } from './result.js';

const CARRIERS = ['dhl', 'ups', 'fedex'];

function view(shipment) {
  return {
    id: shipment.id,
    destination: shipment.destination,
    status: currentStatus(shipment),
    deliveredAt: deliveredAt(shipment),
  };
}

export function createShipment(store, { id, destination, carrier = null } = {}) {
  if (!id) return { ok: false, error: 'id is required' };
  if (!destination) return { ok: false, error: 'destination is required' };
  if (carrier !== null && !CARRIERS.includes(carrier)) {
    throw new ValidationError(`unknown carrier: ${carrier}`);
  }
  try {
    return { ok: true, value: view(addShipment(store, { id, destination, carrier })) };
  } catch (err) {
    return failure(err);
  }
}

export function recordScan(store, id, scan = {}) {
  try {
    return { ok: true, value: view(recordEvent(store, id, scan)) };
  } catch (err) {
    return failure(err);
  }
}

export function getShipment(store, id) {
  try {
    return { ok: true, value: view(findShipment(store, id)) };
  } catch (err) {
    return failure(err);
  }
}

export function listShipments(store, { status } = {}) {
  const views = allShipments(store).map(view);
  return { ok: true, value: status ? views.filter((shipment) => shipment.status === status) : views };
}
