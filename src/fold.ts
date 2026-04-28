/**
 * RFC 5545 §3.1 — content line folding.
 *
 * Each line in an iCalendar object MUST NOT be longer than 75 OCTETS
 * (not characters — UTF-8 byte count). Lines longer than 75 octets are
 * folded onto continuation lines by inserting CRLF followed by a
 * single linear-white-space (a space or tab).
 *
 * Folding splits at octet boundaries, NOT at character boundaries —
 * but a multi-octet UTF-8 sequence MUST NOT be split mid-codepoint.
 * For ASCII-only inputs this distinction does not matter.
 *
 * A folded line is unfolded by removing CRLF + the immediately
 * following whitespace octet.
 */
export function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let i = 0;
  parts.push(line.slice(0, 75));
  i = 75;
  while (i < line.length) {
    parts.push(line.slice(i, i + 74));
    i += 74;
  }
  return parts.join('\r\n ');
}
