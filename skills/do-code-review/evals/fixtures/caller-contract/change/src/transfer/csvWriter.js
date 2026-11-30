import { latestEvent } from '../tracking/status.js';

const HEADER = ['id', 'carrier', 'destination', 'status', 'updated_at'];

export function csvField(value) {
  const text = value == null ? '' : String(value);
  return /[",]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(shipments) {
  const rows = shipments.map((shipment) => {
    const latest = latestEvent(shipment);
    return [shipment.id, shipment.carrier, shipment.destination, latest?.status, latest?.at];
  });
  return [HEADER, ...rows].map((row) => row.map(csvField).join(',')).join('\n') + '\n';
}
