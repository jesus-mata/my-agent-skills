const FULL_PRICE_SEATS = 10;
const VOLUME_RATE = 0.8;

// Charge for every seat of one period: the first 10 seats at the unit price,
// each further seat at 80% of it.
export function seatCharge(unitPrice, seats) {
  const fullPriceSeats = Math.min(seats, FULL_PRICE_SEATS);
  const volumeSeats = seats - fullPriceSeats;
  return Math.round(unitPrice * fullPriceSeats + unitPrice * VOLUME_RATE * volumeSeats);
}
