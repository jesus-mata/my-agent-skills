package ledger

import (
	"fmt"
	"io"
)

// Entry is one movement of money. Deposits have no From and withdrawals
// have no To.
type Entry struct {
	Kind   string
	From   string
	To     string
	Amount int64
}

// Journal records movements of money. Record must return an error when the
// entry was not stored.
type Journal interface {
	Record(e Entry) error
}

// WriterJournal writes one line per entry to an io.Writer, such as a file.
type WriterJournal struct {
	w io.Writer
}

func NewWriterJournal(w io.Writer) *WriterJournal {
	return &WriterJournal{w: w}
}

func (j *WriterJournal) Record(e Entry) error {
	_, err := fmt.Fprintf(j.w, "%s from=%s to=%s amount=%d\n", e.Kind, e.From, e.To, e.Amount)
	return err
}
