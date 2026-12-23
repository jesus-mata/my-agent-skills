# sales-reports

Turns a day's sales into a short text report. All amounts are integer cents.

`build_report(sales)`, exported from the `sales` package, takes a list of `(product, quantity, amount)` tuples and returns the report's text: one line per product in name order, then the total.

Run the tests with `python3 -m unittest`. There is nothing to install; the standard library is enough.
