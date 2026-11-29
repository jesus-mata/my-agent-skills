# src/api

These handlers are the service's public entry points, and their callers branch on the result instead of catching. A handler never throws, not even for invalid input: it returns `{ ok: false, error: <message> }` for every failure and `{ ok: true, value }` on success. Catch what the modules it calls throw and return it through `failure()` from `result.js`.
