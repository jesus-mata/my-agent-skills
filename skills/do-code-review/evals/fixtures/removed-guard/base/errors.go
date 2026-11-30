package ledger

import "errors"

var (
	ErrInvalidID         = errors.New("ledger: invalid account id")
	ErrInvalidOwner      = errors.New("ledger: invalid owner")
	ErrAccountExists     = errors.New("ledger: account already exists")
	ErrNoAccount         = errors.New("ledger: no such account")
	ErrFrozen            = errors.New("ledger: account is frozen")
	ErrNotOwner          = errors.New("ledger: actor does not own the account")
	ErrInvalidAmount     = errors.New("ledger: amount must be positive")
	ErrInsufficientFunds = errors.New("ledger: insufficient funds")
	ErrSameAccount       = errors.New("ledger: cannot transfer to the same account")
)
