import { asciiDigits, kotlinTrim } from './text';

/** Maximum number of digits in a Korean mobile number. */
export const PHONE_MAX_LENGTH = 11;

const MOBILE = /^(?:010[0-9]{8}|01[16789][0-9]{7,8})$/;
const ALLOWED = /^[0-9+\-(). ]+$/;

/** A Korean mobile number. Obtain one with [parsePhoneNumber]. */
export interface PhoneNumber {
  /** Plain digits, such as `01012345678`. */
  readonly digits: string;
  /** The hyphenated presentation, such as `010-1234-5678`. */
  readonly formatted: string;
}

/**
 * Parses [input], tolerating spaces, hyphens, dots, parentheses and a `+82` prefix.
 * Returns `null` if the result is not a Korean mobile number.
 */
export function parsePhoneNumber(input: string): PhoneNumber | null {
  const trimmed = kotlinTrim(input);
  if (!ALLOWED.test(trimmed)) return null;
  let digits = asciiDigits(trimmed);
  if (trimmed.startsWith('+')) {
    if (!digits.startsWith('82')) return null;
    digits = digits.slice(2);
    if (!digits.startsWith('0')) digits = `0${digits}`;
  }
  return MOBILE.test(digits) ? { digits, formatted: formatPhoneDigits(digits) } : null;
}

/** Keeps at most eleven ASCII digits of [input]: what a phone field holds while typing. */
export function phoneDigitsOf(input: string): string {
  return asciiDigits(input).slice(0, PHONE_MAX_LENGTH);
}

/** Formats a partially typed number: `010-1234-5678`, or `011-123-4567` for ten digits. */
export function formatPhoneDigits(digits: string): string {
  const number = digits.slice(0, PHONE_MAX_LENGTH);
  const middle = number.length === PHONE_MAX_LENGTH || number.startsWith('010') ? 4 : 3;
  if (number.length <= 3) return number;
  if (number.length <= 3 + middle) return `${number.slice(0, 3)}-${number.slice(3)}`;
  return `${number.slice(0, 3)}-${number.slice(3, 3 + middle)}-${number.slice(3 + middle)}`;
}
