import { collapseJavaSpaces, isKotlinWhitespace, isLetter, kotlinTrim } from './text';

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 30;

const PUNCTUATION = new Set([' ', '-', '.', "'"]);

/**
 * Returns [input] trimmed with inner whitespace collapsed, or `null` if it is not a plausible
 * name: two to thirty letters, spaces, hyphens, dots or apostrophes.
 */
export function normalizePersonName(input: string): string | null {
  const name = collapseJavaSpaces(kotlinTrim(input));
  const chars = name.split('');
  const plausible =
    name.length >= NAME_MIN_LENGTH &&
    name.length <= NAME_MAX_LENGTH &&
    chars.every((c) => isLetter(c) || PUNCTUATION.has(c)) &&
    chars.some(isLetter);
  return plausible ? name : null;
}

/** Whether [a] and [b] name the same person, ignoring spacing and letter case. */
export function namesMatch(a: string, b: string): boolean {
  return comparisonKey(a) === comparisonKey(b);
}

function comparisonKey(name: string): string {
  return name
    .split('')
    .filter((c) => !isKotlinWhitespace(c))
    .join('')
    .toUpperCase();
}
