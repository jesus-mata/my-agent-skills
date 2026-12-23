import { DeskError } from '../shared/errors.js';

const ADDRESS = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function queueEmail(ctx, message) {
  if (!ADDRESS.test(message.to ?? '')) throw new DeskError('invalid_recipient', `cannot send to ${message.to}`);
  if (!message.subject) throw new DeskError('invalid_input', 'an email needs a subject');
  const email = {
    id: ctx.store.nextId('msg'), to: message.to, subject: message.subject, body: message.body ?? '',
    status: 'queued', queuedAt: ctx.now,
  };
  ctx.store.outbox.push(email);
  return email;
}

export function markSent(ctx, emailId) {
  const email = ctx.store.outbox.find((candidate) => candidate.id === emailId);
  if (!email) throw new DeskError('not_found', `no email ${emailId}`);
  if (email.status === 'sent') throw new DeskError('already_sent', `${emailId} was already sent`);
  email.status = 'sent';
  email.sentAt = ctx.now;
  return email;
}
