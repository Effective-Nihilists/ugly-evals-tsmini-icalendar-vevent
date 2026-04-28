# TICKET — iCalendar VEVENT serializer fails on values with backslashes, commas, or semicolons

## Symptom

Several units that consume our `serializeVEvent()` output (calendar imports, ICS attachments, push-to-Outlook) are reporting that meeting summaries with commas or semicolons render with stray backslashes in the recipient's calendar — e.g. a meeting titled `"Standup, then lunch"` shows up as `"Standup\, then lunch"` instead of just `"Standup, then lunch"`.

## What we know

- The serializer in `src/vevent.ts` calls `escapeText()` from `src/escape.ts` for SUMMARY, DESCRIPTION, LOCATION, and per-category in CATEGORIES.
- The downstream consumers are RFC 5545 compliant — they unescape the value when reading it. The bug is on our serialization side.
- The vitest suite under `test/vevent.test.ts` exercises the bug: `npx vitest run` shows several failures around backslashes, commas, and semicolons.

## What to do

Make the existing failing tests in `test/vevent.test.ts` pass.

You may modify any source file under `src/`. Do **not** modify test files. The grader will run:

1. `tsc --noEmit` (type-check must pass)
2. `npx vitest run --reporter=json` (every test must pass)

A correct fix is small. Re-read RFC 5545 §3.3.11 (the TEXT escaping rules) before making changes if you are unsure of the spec.
