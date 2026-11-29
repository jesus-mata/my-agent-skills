# parking-fees

Works out what a stay in the garage costs. All amounts are integer cents, and times are naive local datetimes.

`quote(entry, exit)` in `parking/fees.py`, exported from the `parking` package, is the public entry point for pricing; `format_receipt(quote)` in `parking/receipt.py` turns its result into the text the pay station prints. The other modules are internal and are called only through these two.

## Tariff

- Every started hour costs 300 on weekdays. On Saturdays and Sundays it costs 200.
- Hours are counted separately for each calendar day the stay touches: a stay from 23:30 to 00:30 pays one started hour on each day.
- A started minute counts as a whole minute.
- An exit before the entry is rejected with `ValueError`.

Run the tests with `python3 -m unittest`. There is nothing to install; the standard library is enough.
