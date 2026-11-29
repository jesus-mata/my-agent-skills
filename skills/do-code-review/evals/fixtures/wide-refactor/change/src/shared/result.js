export function ok(value) {
  return { ok: true, value, error: null };
}

export function fail(code, message) {
  return { ok: false, value: null, error: { code, message } };
}
