# 12: Grace period, daily cap and maximum stay

## What to build

Drivers who only drop someone off are paying for a full hour, and drivers who leave their car for a weekend pay more than a hotel night. `quote(entry, exit)` gets a free grace period and a daily cap, and the very long stays that the office handles by hand stop being priced automatically.

## Acceptance criteria

- [ ] A stay of 15 minutes or less costs nothing: its quote has `amount` 0 and `hours` 0.
- [ ] A stay of 16 minutes or more is charged from its first minute, as before: the grace period is not deducted.
- [ ] No calendar day is charged more than 2400: a stay that runs past midnight is capped separately for each day it touches.
- [ ] A stay longer than 7 days makes `quote` raise `ValueError` with the message `stay too long`; the office prices those by hand.
- [ ] The quote reports in `capped_days` on how many days the cap lowered the charge.

## Out of scope

The receipt text, and any change to the hourly rates.
