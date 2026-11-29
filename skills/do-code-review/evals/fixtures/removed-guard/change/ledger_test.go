package ledger

import (
	"bytes"
	"errors"
	"strings"
	"testing"
)

// failingWriter accepts n writes and fails every write after that.
type failingWriter struct {
	n int
}

func (w *failingWriter) Write(p []byte) (int, error) {
	if w.n == 0 {
		return 0, errors.New("disk full")
	}
	w.n--
	return len(p), nil
}

func newLedger(t *testing.T) (*Ledger, *bytes.Buffer) {
	t.Helper()
	var buf bytes.Buffer
	l := New(NewWriterJournal(&buf))
	for _, a := range []struct{ id, owner string }{{"alice-main", "alice"}, {"bob-main", "bob"}} {
		if err := l.Open(a.id, a.owner); err != nil {
			t.Fatalf("Open(%q): %v", a.id, err)
		}
	}
	return l, &buf
}

func balance(t *testing.T, l *Ledger, id string) int64 {
	t.Helper()
	b, err := l.Balance(id)
	if err != nil {
		t.Fatalf("Balance(%q): %v", id, err)
	}
	return b
}

func TestOpen(t *testing.T) {
	l, _ := newLedger(t)
	if err := l.Open("alice-main", "alice"); !errors.Is(err, ErrAccountExists) {
		t.Errorf("reopening: got %v, want ErrAccountExists", err)
	}
	for _, id := range []string{"", "Alice", "has space", strings.Repeat("a", 33)} {
		if err := l.Open(id, "carol"); !errors.Is(err, ErrInvalidID) {
			t.Errorf("Open(%q): got %v, want ErrInvalidID", id, err)
		}
	}
	if err := l.Open("carol-main", ""); !errors.Is(err, ErrInvalidOwner) {
		t.Errorf("empty owner: got %v, want ErrInvalidOwner", err)
	}
}

func TestDepositAndWithdraw(t *testing.T) {
	l, buf := newLedger(t)
	if err := l.Deposit("alice-main", 1000); err != nil {
		t.Fatal(err)
	}
	if err := l.Withdraw("alice", "alice-main", 400); err != nil {
		t.Fatal(err)
	}
	if got := balance(t, l, "alice-main"); got != 600 {
		t.Errorf("balance = %d, want 600", got)
	}
	want := "deposit from= to=alice-main amount=1000\nwithdraw from=alice-main to= amount=400\n"
	if buf.String() != want {
		t.Errorf("journal = %q, want %q", buf.String(), want)
	}
}

func TestRejectsNonPositiveAmounts(t *testing.T) {
	l, _ := newLedger(t)
	for _, amount := range []int64{0, -5} {
		if err := l.Deposit("alice-main", amount); !errors.Is(err, ErrInvalidAmount) {
			t.Errorf("Deposit(%d): got %v, want ErrInvalidAmount", amount, err)
		}
		if err := l.Withdraw("alice", "alice-main", amount); !errors.Is(err, ErrInvalidAmount) {
			t.Errorf("Withdraw(%d): got %v, want ErrInvalidAmount", amount, err)
		}
	}
}

func TestWithdrawInsufficientFunds(t *testing.T) {
	l, _ := newLedger(t)
	if err := l.Deposit("alice-main", 100); err != nil {
		t.Fatal(err)
	}
	if err := l.Withdraw("alice", "alice-main", 101); !errors.Is(err, ErrInsufficientFunds) {
		t.Errorf("got %v, want ErrInsufficientFunds", err)
	}
	if got := balance(t, l, "alice-main"); got != 100 {
		t.Errorf("balance = %d, want 100", got)
	}
}

func TestTransfer(t *testing.T) {
	l, buf := newLedger(t)
	if err := l.Deposit("alice-main", 1000); err != nil {
		t.Fatal(err)
	}
	if err := l.Transfer("alice", "alice-main", "bob-main", 250); err != nil {
		t.Fatal(err)
	}
	if got := balance(t, l, "alice-main"); got != 750 {
		t.Errorf("alice balance = %d, want 750", got)
	}
	if got := balance(t, l, "bob-main"); got != 250 {
		t.Errorf("bob balance = %d, want 250", got)
	}
	if !strings.HasSuffix(buf.String(), "transfer from=alice-main to=bob-main amount=250\n") {
		t.Errorf("journal = %q, want a transfer entry last", buf.String())
	}
}

func TestTransferRejections(t *testing.T) {
	l, _ := newLedger(t)
	if err := l.Deposit("alice-main", 1000); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name            string
		actor, from, to string
		amount          int64
		want            error
	}{
		{"not the owner", "bob", "alice-main", "bob-main", 100, ErrNotOwner},
		{"same account", "alice", "alice-main", "alice-main", 100, ErrSameAccount},
		{"unknown destination", "alice", "alice-main", "nobody", 100, ErrNoAccount},
		{"more than the balance", "alice", "alice-main", "bob-main", 1001, ErrInsufficientFunds},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := l.Transfer(tt.actor, tt.from, tt.to, tt.amount); !errors.Is(err, tt.want) {
				t.Errorf("got %v, want %v", err, tt.want)
			}
			if got := balance(t, l, "alice-main"); got != 1000 {
				t.Errorf("alice balance = %d, want 1000", got)
			}
		})
	}
}

func TestFrozenAccount(t *testing.T) {
	l, _ := newLedger(t)
	if err := l.Deposit("alice-main", 1000); err != nil {
		t.Fatal(err)
	}
	if err := l.Freeze("bob-main"); err != nil {
		t.Fatal(err)
	}
	if err := l.Deposit("bob-main", 10); !errors.Is(err, ErrFrozen) {
		t.Errorf("Deposit: got %v, want ErrFrozen", err)
	}
	if err := l.Transfer("alice", "alice-main", "bob-main", 10); !errors.Is(err, ErrFrozen) {
		t.Errorf("Transfer in: got %v, want ErrFrozen", err)
	}
	if err := l.Withdraw("bob", "bob-main", 10); !errors.Is(err, ErrFrozen) {
		t.Errorf("Withdraw: got %v, want ErrFrozen", err)
	}
}

func TestDepositJournalFailure(t *testing.T) {
	l := New(NewWriterJournal(&failingWriter{n: 0}))
	if err := l.Open("alice-main", "alice"); err != nil {
		t.Fatal(err)
	}
	if err := l.Deposit("alice-main", 500); err == nil {
		t.Fatal("Deposit succeeded with a failing journal")
	}
	if got := balance(t, l, "alice-main"); got != 0 {
		t.Errorf("balance = %d, want 0", got)
	}
}

func TestWithdrawJournalFailure(t *testing.T) {
	l := New(NewWriterJournal(&failingWriter{n: 1}))
	if err := l.Open("alice-main", "alice"); err != nil {
		t.Fatal(err)
	}
	if err := l.Deposit("alice-main", 500); err != nil {
		t.Fatal(err)
	}
	if err := l.Withdraw("alice", "alice-main", 200); err == nil {
		t.Fatal("Withdraw succeeded with a failing journal")
	}
	if got := balance(t, l, "alice-main"); got != 500 {
		t.Errorf("balance = %d, want 500", got)
	}
}
