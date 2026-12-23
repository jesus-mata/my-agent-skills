import assert from 'node:assert/strict';
import { test } from 'node:test';
import { book, cancel, createStore, joinWaitlist } from '../src/bookings.js';

const at = (hour) => Date.UTC(2026, 2, 10, hour);
const slot = (userId, from, to, roomId = 'oak') => ({ roomId, userId, start: at(from), end: at(to) });

test('a taken time is refused, in that room only', () => {
  const store = createStore();
  book(store, slot('ana', 9, 11));
  assert.deepEqual(book(store, slot('ben', 10, 12)), { error: 'taken' });
  assert.ok(book(store, slot('ben', 10, 12, 'elm')).booking);
});

test('a booking can start when another ends', () => {
  const store = createStore();
  book(store, slot('ana', 9, 10));
  assert.ok(book(store, slot('ben', 10, 11)).booking);
  assert.ok(book(store, slot('cem', 8, 9)).booking);
});

test('four hours is the longest booking', () => {
  const store = createStore();
  assert.ok(book(store, slot('ana', 9, 13)).booking);
  assert.deepEqual(book(store, slot('ana', 14, 19)), { error: 'too_long' });
  assert.deepEqual(joinWaitlist(store, slot('ana', 14, 19)), { error: 'too_long' });
});

test('only the person who booked can cancel', () => {
  const store = createStore();
  const { booking } = book(store, slot('ana', 9, 10));
  assert.deepEqual(cancel(store, booking.id, 'ben'), { error: 'not_yours' });
  assert.equal(booking.status, 'active');
});

test('cancelling books the first person waiting', () => {
  const store = createStore();
  const { booking } = book(store, slot('ana', 9, 10));
  joinWaitlist(store, slot('ben', 9, 10));
  joinWaitlist(store, slot('cem', 9, 10));
  const { promoted } = cancel(store, booking.id, 'ana');
  assert.equal(promoted.userId, 'ben');
  assert.deepEqual(store.waitlist.map((request) => request.userId), ['cem']);
});

test('cancelling with nobody waiting promotes nobody', () => {
  const store = createStore();
  const { booking } = book(store, slot('ana', 9, 10));
  assert.equal(cancel(store, booking.id, 'ana').promoted, null);
});
