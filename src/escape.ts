/**
 * RFC 5545 §3.3.11 — TEXT property escaping.
 *
 * Inside a TEXT property value the following characters MUST be
 * escaped with a backslash:
 *
 *   - backslash itself  (\)   →  \\
 *   - newline (LF)      (\n)  →  \n
 *   - comma             (,)   →  \,
 *   - semicolon         (;)   →  \;
 *
 * Colon (:) is NOT escaped inside a value — it is a delimiter only
 * before the value starts.
 *
 * The order matters: backslash MUST be escaped first; otherwise the
 * backslashes we insert for the other escapes would themselves get
 * doubled.
 */
export function escapeText(value: string): string {
  return value
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n')
    .replace(/\\/g, '\\\\');
}
