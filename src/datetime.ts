/**
 * RFC 5545 §3.3.5 — DATE-TIME format helpers.
 *
 * UTC date-times are written as YYYYMMDDTHHMMSSZ (no separators,
 * trailing Z). All-day dates are written as YYYYMMDD with a
 * `;VALUE=DATE` parameter on the property.
 */

function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}

/** Format a Date as RFC 5545 UTC date-time: YYYYMMDDTHHMMSSZ. */
export function formatUtcDateTime(d: Date): string {
  return (
    d.getUTCFullYear() +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate()) +
    'T' +
    pad2(d.getUTCHours()) +
    pad2(d.getUTCMinutes()) +
    pad2(d.getUTCSeconds()) +
    'Z'
  );
}

/** Format a Date as RFC 5545 floating date (YYYYMMDD), UTC. */
export function formatUtcDate(d: Date): string {
  return (
    d.getUTCFullYear() +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate())
  );
}
