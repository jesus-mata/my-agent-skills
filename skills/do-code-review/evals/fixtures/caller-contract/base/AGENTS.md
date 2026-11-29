# Working in parcel-tracker

- Validation failures must be thrown as a `ValidationError` from `src/errors.js`. Never throw a bare `Error` for bad input.
- Statuses, carriers and other fixed sets of values are defined once, in `src/constants.js`. Never repeat their literals in another module.
- Never read the clock in `src/` (`Date.now()`, or `new Date()` with no argument). Take the current time as a `now` argument so results are reproducible in tests.
- Prefer named exports over default exports.
- Every change comes with tests; run them with `npm test`.
