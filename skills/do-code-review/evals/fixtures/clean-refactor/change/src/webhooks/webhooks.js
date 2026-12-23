import { DeskError } from '../shared/errors.js';

export const EVENTS = ['invoice.issued', 'invoice.paid', 'subscription.renewed', 'subscription.cancelled'];

export function registerEndpoint(ctx, input) {
  let url;
  try {
    url = new URL(input.url);
  } catch {
    throw new DeskError('invalid_url', `${input.url} is not a URL`);
  }
  if (url.protocol !== 'https:') throw new DeskError('invalid_url', 'endpoints must use https');
  const events = input.events ?? [];
  const unknown = events.find((event) => !EVENTS.includes(event));
  if (unknown || events.length === 0) throw new DeskError('unknown_event', `cannot subscribe to ${unknown ?? 'nothing'}`);
  const endpoint = { id: ctx.store.nextId('hook'), url: url.href, events };
  ctx.store.endpoints.set(endpoint.id, endpoint);
  return endpoint;
}

export function dispatchEvent(ctx, type, payload) {
  if (!EVENTS.includes(type)) throw new DeskError('unknown_event', `no event ${type}`);
  const created = [];
  for (const endpoint of ctx.store.endpoints.values()) {
    if (!endpoint.events.includes(type)) continue;
    const delivery = { id: ctx.store.nextId('dlv'), endpointId: endpoint.id, type, payload, createdAt: ctx.now, attempts: 0 };
    ctx.store.deliveries.push(delivery);
    created.push(delivery);
  }
  return created;
}
