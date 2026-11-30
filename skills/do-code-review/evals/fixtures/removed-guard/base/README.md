# ledger

Keeps account balances and moves money between accounts. All amounts are integer cents.

The public entry points are in package `ledger`:

- `New(j Journal) *Ledger` and `NewWriterJournal(w io.Writer) *WriterJournal`
- `(*Ledger).Open(id, owner string) error`
- `(*Ledger).Deposit(id string, amount int64) error`
- `(*Ledger).Withdraw(actor, id string, amount int64) error`
- `(*Ledger).Transfer(actor, from, to string, amount int64) error`
- `(*Ledger).Freeze(id string) error`
- `(*Ledger).Balance(id string) (int64, error)`

Everything else is internal and is reached only through these.

## Rules

- An account id is 1 to 32 characters of lowercase letters, digits and dashes.
- Every amount must be greater than zero.
- Only an account's owner (the `actor`) can withdraw from it or transfer out of it.
- A frozen account takes no deposits, withdrawals or transfers in either direction.
- No account may go below zero.
- Every movement is written to the journal. A movement the journal fails to record is not applied: the call returns the error and every balance stays as it was.

Run the tests with `go test ./...`. There is nothing to install.
