import { fail, ok } from '../shared/result.js';

const ADDRESS = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function queueEmail(store, message, now) {
  if (!ADDRESS.test(message.to ?? '')) return fail('invalid_recipient', `cannot send to ${message.to}`);
  if (!message.subject) return fail('invalid_input', 'an email needs a subject');
  const email = {
    id: store.nextId('msg'), to: message.to, subject: message.subject, body: message.body ?? '',
    status: 'queued', queuedAt: now,
  };
  store.outbox.push(email);
  return ok(email);
}

export function markSent(store, emailId, now) {
  const email = store.outbox.find((candidate) => candidate.id === emailId);
  if (!email) return fail('not_found', `no email ${emailId}`);
  if (email.status === 'sent') return fail('already_sent', `${emailId} was already sent`);
  email.status = 'sent';
  email.sentAt = now;
  return ok(email);
}
