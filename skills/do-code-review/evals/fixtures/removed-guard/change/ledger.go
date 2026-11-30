// Package ledger keeps account balances in integer cents and records every
// movement of money in a journal.
package ledger

import (
	"fmt"
	"sync"
)

type Account struct {
	ID      string
	Owner   string
	Balance int64
	Frozen  bool
}

type Ledger struct {
	mu       sync.Mutex
	accounts map[string]*Account
	journal  Journal
}

func New(j Journal) *Ledger {
	return &Ledger{accounts: make(map[string]*Account), journal: j}
}

// Open creates an empty account owned by owner.
func (l *Ledger) Open(id, owner string) error {
	if !validID(id) {
		return ErrInvalidID
	}
	if owner == "" {
		return ErrInvalidOwner
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	if _, ok := l.accounts[id]; ok {
		return fmt.Errorf("%w: %q", ErrAccountExists, id)
	}
	l.accounts[id] = &Account{ID: id, Owner: owner}
	return nil
}

// Freeze stops all movements into and out of the account.
func (l *Ledger) Freeze(id string) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	acct, err := l.lookup(id)
	if err != nil {
		return err
	}
	acct.Frozen = true
	return nil
}

func (l *Ledger) Balance(id string) (int64, error) {
	l.mu.Lock()
	defer l.mu.Unlock()
	acct, err := l.lookup(id)
	if err != nil {
		return 0, err
	}
	return acct.Balance, nil
}

// lookup returns the account with the given id. l.mu must be held.
func (l *Ledger) lookup(id string) (*Account, error) {
	acct, ok := l.accounts[id]
	if !ok {
		return nil, fmt.Errorf("%w: %q", ErrNoAccount, id)
	}
	return acct, nil
}

// active returns the account with the given id if it is not frozen. l.mu
// must be held.
func (l *Ledger) active(id string) (*Account, error) {
	acct, err := l.lookup(id)
	if err != nil {
		return nil, err
	}
	if acct.Frozen {
		return nil, fmt.Errorf("%w: %q", ErrFrozen, id)
	}
	return acct, nil
}

// owned returns the active account with the given id if actor owns it. l.mu
// must be held.
func (l *Ledger) owned(actor, id string) (*Account, error) {
	acct, err := l.active(id)
	if err != nil {
		return nil, err
	}
	if acct.Owner != actor {
		return nil, ErrNotOwner
	}
	return acct, nil
}

func validID(id string) bool {
	if len(id) == 0 || len(id) > 32 {
		return false
	}
	for _, r := range id {
		if (r < 'a' || r > 'z') && (r < '0' || r > '9') && r != '-' {
			return false
		}
	}
	return true
}
