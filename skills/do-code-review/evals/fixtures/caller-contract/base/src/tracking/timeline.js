// A shipment's events in the order they happened, oldest first. Scans can arrive
// late, so the order they were recorded in is not reliable.
export function timeline(shipment) {
  return [...shipment.events].sort((a, b) => a.at - b.at);
}
