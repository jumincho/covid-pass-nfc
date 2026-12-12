/**
 * Character helpers that follow Kotlin and Java semantics, so that the port treats text the
 * same way as the `:core` module. Strings are handled as UTF-16 code units, like Kotlin chars.
 */

/** Kotlin's `Char.isWhitespace()`: Java whitespace plus every Unicode space separator. */
const KOTLIN_WHITESPACE = /^[\t\n\v\f\r\x1c-\x1f\p{Zs}\u2028\u2029]$/u;

/** Java's regex `\s`, which matches ASCII whitespace only. */
export const JAVA_SPACE = '[ \\t\\n\\x0B\\f\\r]';

const JAVA_SPACE_RUN = new RegExp(`${JAVA_SPACE}+`, 'g');

export function isKotlinWhitespace(char: string): boolean {
  return KOTLIN_WHITESPACE.test(char);
}

/** Kotlin's `Char.isLetter()` for one UTF-16 code unit. */
export function isLetter(char: string): boolean {
  return /^\p{L}$/u.test(char);
}

/** Java's `Character.isISOControl`. */
export function isIsoControl(char: string): boolean {
  const code = char.charCodeAt(0);
  return code <= 0x1f || (code >= 0x7f && code <= 0x9f);
}

/** Kotlin's `String.trim()`, which removes characters for which `isWhitespace` holds. */
export function kotlinTrim(text: string): string {
  let start = 0;
  let end = text.length;
  while (start < end && isKotlinWhitespace(text[start]!)) start++;
  while (end > start && isKotlinWhitespace(text[end - 1]!)) end--;
  return text.slice(start, end);
}

/** `replace(Regex("\\s+"), " ")` in Kotlin, which uses Java's ASCII-only `\s`. */
export function collapseJavaSpaces(text: string): string {
  return text.replace(JAVA_SPACE_RUN, ' ');
}

/** Kotlin's `String.lines()`: splits on CRLF, LF and CR. */
export function kotlinLines(text: string): string[] {
  return text.split(/\r\n|\n|\r/);
}

/** Keeps the ASCII digits of [text]. */
export function asciiDigits(text: string): string {
  return text.replace(/[^0-9]/g, '');
}

/** Escapes [text] for use as a literal inside a regular expression. */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}
