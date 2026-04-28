# TICKET — Calendar export rendering issues reported by enterprise customers

## Reports we've gotten

- "Outlook is showing extra backslashes in front of every comma in our meeting titles."
- "When I export a meeting whose location has a comma in it (e.g. `Berlin, Germany`), the location field gets truncated at the comma in some clients but not others."
- "Long meeting names — say a 200-character title — come out garbled. The first 75 characters are fine, then the rest is on a separate line that some calendar apps render as a second event."

These are all coming from the same `serializeVEvent()` exporter under `src/`. The team that wrote it left, and the spec these clients rely on is RFC 5545.

## Repro

There is a vitest suite under `test/`. Right now, several of these tests are failing. Run `npx vitest run` and look at the failures.

## What we need

- All tests under `test/` pass.
- `tsc --noEmit` is clean.
- Test files are not modified — only source.

The fix is in `src/`. Read the spec sections the source files reference if anything is unclear.
