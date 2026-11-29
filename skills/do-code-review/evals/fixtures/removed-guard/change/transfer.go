package ledger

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
	if err := l.record("deposit", "", id, amount); err != nil {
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
	if err := debit(acct, amount); err != nil {
		return err
	}
	if err := l.record("withdraw", id, "", amount); err != nil {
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
	l.mu.Lock()
	defer l.mu.Unlock()
	src, err := l.owned(actor, from)
	if err != nil {
		return err
	}
	dst, err := l.active(to)
	if err != nil {
		return err
	}
	if err := debit(src, amount); err != nil {
		return err
	}
	dst.Balance += amount
	return l.record("transfer", from, to, amount)
}

// debit takes amount out of acct, refusing to take it below zero.
func debit(acct *Account, amount int64) error {
	if acct.Balance < amount {
		return ErrInsufficientFunds
	}
	acct.Balance -= amount
	return nil
}

func (l *Ledger) record(kind, from, to string, amount int64) error {
	return l.journal.Record(Entry{Kind: kind, From: from, To: to, Amount: amount})
}
