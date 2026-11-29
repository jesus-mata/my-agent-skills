package ledger

import "fmt"

// Deposit adds amount to the account.
func (l *Ledger) Deposit(id string, amount int64) error {
	if amount <= 0 {
		return ErrInvalidAmount
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	acct, err := l.active(id)
	if err != nil {
		return err
	}
	acct.Balance += amount
	if err := l.journal.Record(Entry{Kind: "deposit", To: id, Amount: amount}); err != nil {
		acct.Balance -= amount
		return err
	}
	return nil
}

// Withdraw takes amount out of an account that actor owns.
func (l *Ledger) Withdraw(actor, id string, amount int64) error {
	if amount <= 0 {
		return ErrInvalidAmount
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	acct, err := l.active(id)
	if err != nil {
		return err
	}
	if acct.Owner != actor {
		return ErrNotOwner
	}
	if acct.Balance < amount {
		return ErrInsufficientFunds
	}
	acct.Balance -= amount
	if err := l.journal.Record(Entry{Kind: "withdraw", From: id, Amount: amount}); err != nil {
		acct.Balance += amount
		return err
	}
	return nil
}

// Transfer moves amount from an account that actor owns to another account.
func (l *Ledger) Transfer(actor, from, to string, amount int64) error {
	if from == to {
		return ErrSameAccount
	}
	if amount <= 0 {
		return ErrInvalidAmount
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if from == "" {
		return fmt.Errorf("%w: %q", ErrNoAccount, from)
	}
	src, err := l.active(from)
	if err != nil {
		return err
	}
	if src.Owner != actor {
		return ErrNotOwner
	}
	if to == "" {
		return fmt.Errorf("%w: %q", ErrNoAccount, to)
	}
	dst, err := l.active(to)
	if err != nil {
		return err
	}
	if src.Balance < amount {
		return ErrInsufficientFunds
	}
	src.Balance -= amount
	dst.Balance += amount
	if err := l.journal.Record(Entry{Kind: "transfer", From: from, To: to, Amount: amount}); err != nil {
		src.Balance += amount
		dst.Balance -= amount
		return err
	}
	return nil
}
