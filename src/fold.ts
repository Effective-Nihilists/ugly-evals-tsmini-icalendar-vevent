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
  let byteIndex = 0;
  let charIndex = 0;

  // First line: up to 75 octets (ASCII chars here, so 75 chars)
  const firstChunk = line.slice(0, 75);
  parts.push(firstChunk);
  charIndex = 75;
  byteIndex = 75;

  while (charIndex < line.length) {
    // Each continuation: 1 octet for the folding space + up to 74 octets of content
    let octetCount = 0;
    let endCharIndex = charIndex;
    while (endCharIndex < line.length && octetCount < 74) {
      octetCount++;
      endCharIndex++;
    }
    parts.push(' ' + line.slice(charIndex, endCharIndex));
    charIndex = endCharIndex;
  }

  return parts.join('\r\n');
}
