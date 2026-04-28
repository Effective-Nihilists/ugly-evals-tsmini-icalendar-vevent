import { describe, it, expect } from 'vitest';
import { serializeVEvent } from '../src/vevent.js';
import type { CalendarEvent } from '../src/types.js';

const FIXED_CREATED = new Date(Date.UTC(2025, 0, 15, 10, 0, 0));

function baseEvent(overrides: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    uid: 'evt-1@example.com',
    summary: 'Team standup',
    start: new Date(Date.UTC(2025, 0, 20, 14, 30, 0)),
    end: new Date(Date.UTC(2025, 0, 20, 15, 0, 0)),
    created: FIXED_CREATED,
    ...overrides,
  };
}

describe('serializeVEvent — RFC 5545 conformance', () => {
  it('serializes a minimal event with exact line ordering and CRLF separators', () => {
    const out = serializeVEvent(baseEvent());
    expect(out).toBe(
      'BEGIN:VEVENT\r\n' +
        'UID:evt-1@example.com\r\n' +
        'DTSTAMP:20250115T100000Z\r\n' +
        'DTSTART:20250120T143000Z\r\n' +
        'DTEND:20250120T150000Z\r\n' +
        'SUMMARY:Team standup\r\n' +
        'END:VEVENT'
    );
  });

  it('escapes a comma in SUMMARY as \\, (single backslash, not double)', () => {
    const out = serializeVEvent(baseEvent({ summary: 'Standup, then lunch' }));
    expect(out).toContain('SUMMARY:Standup\\, then lunch');
    expect(out).not.toContain('SUMMARY:Standup\\\\,');
  });

  it('escapes a semicolon in SUMMARY as \\;', () => {
    const out = serializeVEvent(baseEvent({ summary: 'Q1; Q2 review' }));
    expect(out).toContain('SUMMARY:Q1\\; Q2 review');
    expect(out).not.toContain('\\\\;');
  });

  it('escapes a newline in DESCRIPTION as the literal two-char sequence backslash-n', () => {
    const out = serializeVEvent(
      baseEvent({ description: 'line one\nline two' }),
    );
    expect(out).toContain('DESCRIPTION:line one\\nline two');
    // The actual newline char must NOT survive in the output value
    // (the only newlines are the CRLFs between content lines).
    const desc = out.split('\r\n').find((l) => l.startsWith('DESCRIPTION:'))!;
    expect(desc).toBe('DESCRIPTION:line one\\nline two');
  });

  it('escapes a literal backslash in DESCRIPTION as \\\\ (and only as \\\\)', () => {
    const out = serializeVEvent(
      baseEvent({ description: 'path C:\\Users\\alice' }),
    );
    expect(out).toContain('DESCRIPTION:path C:\\\\Users\\\\alice');
  });

  it('handles backslash AND comma together without producing \\\\\\\\, sequences', () => {
    // Input contains a real backslash followed by a real comma.
    // Per RFC 5545, the output value must be: \\\, — that is,
    //   backslash (\\) for the input \, then \, for the input ,.
    // It must NOT be \\\\, (4 backslashes + comma).
    const out = serializeVEvent(
      baseEvent({ description: 'a\\,b' }),
    );
    const desc = out.split('\r\n').find((l) => l.startsWith('DESCRIPTION:'))!;
    expect(desc).toBe('DESCRIPTION:a\\\\\\,b');
  });

  it('escapes a comma inside LOCATION', () => {
    const out = serializeVEvent(baseEvent({ location: 'Berlin, Germany' }));
    const loc = out.split('\r\n').find((l) => l.startsWith('LOCATION:'))!;
    expect(loc).toBe('LOCATION:Berlin\\, Germany');
  });

  it('escapes a semicolon inside LOCATION', () => {
    const out = serializeVEvent(
      baseEvent({ location: 'Floor 3; Room 305' }),
    );
    const loc = out.split('\r\n').find((l) => l.startsWith('LOCATION:'))!;
    expect(loc).toBe('LOCATION:Floor 3\\; Room 305');
  });

  it('escapes commas inside a single CATEGORIES value but not between values', () => {
    const out = serializeVEvent(
      baseEvent({ categories: ['work', 'urgent, blocking', 'q1'] }),
    );
    expect(out).toContain('CATEGORIES:work,urgent\\, blocking,q1');
  });

  it('emits DTSTART;VALUE=DATE / DTEND;VALUE=DATE for all-day events', () => {
    const out = serializeVEvent(
      baseEvent({
        allDay: true,
        start: new Date(Date.UTC(2025, 0, 20, 0, 0, 0)),
        end: new Date(Date.UTC(2025, 0, 21, 0, 0, 0)),
      }),
    );
    expect(out).toContain('DTSTART;VALUE=DATE:20250120');
    expect(out).toContain('DTEND;VALUE=DATE:20250121');
    expect(out).not.toMatch(/DTSTART:[0-9]{8}T/);
  });

  it('passes RRULE through verbatim (no escaping)', () => {
    const out = serializeVEvent(
      baseEvent({ rrule: 'FREQ=WEEKLY;BYDAY=MO,WE,FR' }),
    );
    expect(out).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
  });

  it('omits DESCRIPTION/LOCATION/CATEGORIES/RRULE lines when not provided', () => {
    const out = serializeVEvent(baseEvent());
    expect(out).not.toContain('DESCRIPTION');
    expect(out).not.toContain('LOCATION');
    expect(out).not.toContain('CATEGORIES');
    expect(out).not.toContain('RRULE');
  });

  it('folds long lines at 75 octets, with continuation lines starting with one space', () => {
    const longSummary = 'A'.repeat(200);
    const out = serializeVEvent(baseEvent({ summary: longSummary }));
    const summaryLines = out
      .split('\r\n')
      .reduce<string[]>((acc, l, i, all) => {
        if (l.startsWith('SUMMARY:')) acc.push(l);
        else if (acc.length && (l.startsWith(' ') || l.startsWith('\t'))) acc.push(l);
        else if (acc.length && acc[acc.length - 1].startsWith('SUMMARY:')) {
          // first non-continuation line after SUMMARY ends the run
        }
        return acc;
      }, []);
    // The first line must be exactly 75 octets including "SUMMARY:".
    expect(summaryLines[0]!.length).toBe(75);
    // Continuation lines must start with a single space.
    expect(summaryLines[1]!.startsWith(' ')).toBe(true);
    expect(summaryLines[1]![1]).not.toBe(' ');
    // Unfolding (drop CRLF + 1 leading WS) must restore the value.
    const unfolded = summaryLines
      .map((l, i) => (i === 0 ? l : l.slice(1)))
      .join('');
    expect(unfolded).toBe('SUMMARY:' + longSummary);
  });
});
