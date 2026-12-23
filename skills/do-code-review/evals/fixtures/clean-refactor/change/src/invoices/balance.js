/** What is left to pay on an invoice, late fee included. */
export function amountDue(invoice) {
  return invoice.total + invoice.lateFee - invoice.paid;
}
