# 14: Carrier and recency on the tracking page

## What to build

Customers checking a parcel want to know who is carrying it and how fresh the information is, with the latest scan at the top. Shipments get an optional carrier. `trackShipment` shows it, lists the scans newest first and says how long ago the last one was. Operations also want the carrier in the CSV export.

## Acceptance criteria

- [ ] `trackShipment` lists a shipment's events newest first.
- [ ] `trackShipment` returns `minutesSinceUpdate`: the whole minutes since the newest event, or `null` when there are no events.
- [ ] `createShipment` accepts an optional `carrier`, one of `dhl`, `ups` or `fedex`; any other value is rejected and no shipment is created. `trackShipment` returns the carrier, or `null` when none was given.
- [ ] The CSV export includes each shipment's carrier in a `carrier` column.

## Out of scope

Changing a shipment's carrier after it is created.
