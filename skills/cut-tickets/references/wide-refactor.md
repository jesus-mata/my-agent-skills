# Wide refactors

A **wide refactor** is one mechanical change, such as renaming a column or retyping a shared
symbol, whose **blast radius** fans across the codebase. A single edit breaks call sites
everywhere at once, so no vertical slice can land green. Sequence it as **expand–contract**:

1. **Expand.** One ticket adds the new form beside the old one. Nothing breaks, because the old
   form still exists.
2. **Migrate.** Move the call sites over in batches sized by blast radius (per package, per
   directory). Each batch is its own ticket with a needs edge to the expand ticket. The batches
   run in parallel when they touch different files, and the gate stays green from batch to batch.
3. **Contract.** One ticket deletes the old form once no caller remains, with a needs edge to
   every migrate batch.

None of these tickets makes a spec criterion observable, so each carries ticket criteria (`TC-n`):
the invariant from the spec it preserves, and for the contract ticket, that no reference to the
old form remains.

When even the batches cannot stay green alone, keep the same sequence and add one final
integrate-and-verify ticket that every batch blocks. Say in each batch's Verification that its
gate is promised only at that final ticket.
