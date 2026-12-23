import assert from 'node:assert/strict';
import { test } from 'node:test';
import { book, bookingsFor, cancel, createStore } from '../src/bookings.js';

const at = (hour) => Date.UTC(2026, 2, 10, hour);

test('lists the bookings of a room in start order', () => {
  const store = createStore();
  const late = book(store, { roomId: 'oak', userId: 'ana', start: at(14), end: at(15) }).booking;
  const early = book(store, { roomId: 'oak', userId: 'ben', start: at(9), end: at(10) }).booking;
  book(store, { roomId: 'elm', userId: 'ana', start: at(9), end: at(10) });
  assert.deepEqual(bookingsFor(store, 'oak'), [early, late]);
});

test('a booking is cancelled once', () => {
  const store = createStore();
  const { booking } = book(store, { roomId: 'oak', userId: 'ana', start: at(9), end: at(10) });
  assert.equal(cancel(store, booking.id, 'ana').booking.status, 'cancelled');
  assert.deepEqual(cancel(store, booking.id, 'ana'), { error: 'already_cancelled' });
});

test('an unknown booking is not found', () => {
  assert.deepEqual(cancel(createStore(), 'bk_404', 'ana'), { error: 'not_found' });
});
