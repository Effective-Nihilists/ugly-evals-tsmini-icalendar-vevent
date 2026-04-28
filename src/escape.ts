/**
 * Apply RFC 5545 TEXT-value escaping to a string before placing it
 * in a property like SUMMARY, DESCRIPTION, LOCATION, or a single
 * CATEGORIES item.
 */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
}
