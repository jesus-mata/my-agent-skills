import { addShipment, allShipments, recordEvent } from '../store.js';
import { fromCsv } from '../transfer/csvReader.js';
import { toCsv } from '../transfer/csvWriter.js';
import { failure } from './result.js';

export function exportShipments(store) {
  return { ok: true, value: toCsv(allShipments(store)) };
}

export function importShipments(store, csv) {
  try {
    const records = fromCsv(csv);
    for (const record of records) {
      addShipment(store, { id: record.id, destination: record.destination });
      if (record.status) {
        recordEvent(store, record.id, { status: record.status, at: record.updatedAt });
      }
    }
    return { ok: true, value: { imported: records.length } };
  } catch (err) {
    return failure(err);
  }
}
