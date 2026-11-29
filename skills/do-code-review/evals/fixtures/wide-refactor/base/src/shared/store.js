export function createStore() {
  let seq = 0;
  return {
    customers: new Map(),
    contacts: new Map(),
    subscriptions: new Map(),
    invoices: new Map(),
    invoiceCounters: new Map(),
    payments: new Map(),
    endpoints: new Map(),
    deliveries: [],
    outbox: [],
    nextId(prefix) {
      seq += 1;
      return `${prefix}_${seq}`;
    },
  };
}
