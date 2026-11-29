// A shipment's events, newest first, the way customers read them. Scans can arrive
// late, so the order they were recorded in is not reliable.
export function timeline(shipment) {
  return [...shipment.events].sort((a, b) => b.at - a.at);
}
