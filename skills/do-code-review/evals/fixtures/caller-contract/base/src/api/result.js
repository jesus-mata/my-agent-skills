export function failure(err) {
  return { ok: false, error: err instanceof Error ? err.message : String(err) };
}
