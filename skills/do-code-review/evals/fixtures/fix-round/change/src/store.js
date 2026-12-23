export function createStore() {
  let seq = 0;
  return {
    bookings: new Map(),
    waitlist: [],
    nextId() {
      seq += 1;
      return `bk_${seq}`;
    },
  };
}
