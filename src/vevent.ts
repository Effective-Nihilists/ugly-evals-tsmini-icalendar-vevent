import type { CalendarEvent } from './types.js';
import { escapeText } from './escape.js';
import { formatUtcDateTime, formatUtcDate } from './datetime.js';
import { foldLine } from './fold.js';

/**
 * Serialize a CalendarEvent into an RFC 5545 VEVENT block.
 *
 * Lines are joined by CRLF as required by the spec, and lines
 * longer than 75 octets are folded.
 *
 * Property order:
 *   BEGIN:VEVENT
 *   UID
 *   DTSTAMP        (= created, in UTC)
 *   DTSTART        (with VALUE=DATE for all-day)
 *   DTEND          (with VALUE=DATE for all-day)
 *   SUMMARY
 *   DESCRIPTION    (omitted if undefined)
 *   LOCATION       (omitted if undefined)
 *   CATEGORIES     (omitted if empty/undefined)
 *   RRULE          (omitted if undefined)
 *   END:VEVENT
 */
export function serializeVEvent(ev: CalendarEvent): string {
  const lines: string[] = [];
  lines.push('BEGIN:VEVENT');
  lines.push('UID:' + ev.uid);
  lines.push('DTSTAMP:' + formatUtcDateTime(ev.created));

  if (ev.allDay) {
    lines.push('DTSTART;VALUE=DATE:' + formatUtcDate(ev.start));
    lines.push('DTEND;VALUE=DATE:' + formatUtcDate(ev.end));
  } else {
    lines.push('DTSTART:' + formatUtcDateTime(ev.start));
    lines.push('DTEND:' + formatUtcDateTime(ev.end));
  }

  lines.push('SUMMARY:' + escapeText(ev.summary));
  if (ev.description !== undefined) {
    lines.push('DESCRIPTION:' + escapeText(ev.description));
  }
  if (ev.location !== undefined) {
    lines.push('LOCATION:' + escapeText(ev.location));
  }
  if (ev.categories && ev.categories.length > 0) {
    lines.push('CATEGORIES:' + ev.categories.map(escapeText).join(','));
  }
  if (ev.rrule !== undefined) {
    lines.push('RRULE:' + ev.rrule);
  }
  lines.push('END:VEVENT');

  return lines.map(foldLine).join('\r\n');
}
