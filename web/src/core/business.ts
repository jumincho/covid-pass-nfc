import { asciiDigits, isKotlinWhitespace } from './text';

/** Why a candidate string is not a valid business registration number. */
export type BusinessNumberProblem = 'WRONG_FORMAT' | 'CHECKSUM_MISMATCH';

/** Number of digits in a Korean business registration number (사업자등록번호). */
export const BUSINESS_NUMBER_LENGTH = 10;

/** The National Tax Service weights for the first nine digits. */
export const CHECKSUM_WEIGHTS = [1, 3, 7, 1, 3, 7, 1, 3, 5] as const;

/** A well-formed business registration number. Obtain one with [parseBusinessNumber]. */
export interface BusinessNumber {
  /** The ten digits without separators, such as `1248100998`. */
  readonly digits: string;
  /** The conventional `123-45-67890` presentation. */
  readonly formatted: string;
}

export function parseBusinessNumber(input: string): BusinessNumber | null {
  if (businessNumberProblem(input) !== null) return null;
  const digits = stripSeparators(input);
  return { digits, formatted: formatBusinessDigits(digits) };
}

export function businessNumberProblem(input: string): BusinessNumberProblem | null {
  const digits = stripSeparators(input);
  if (digits.length !== BUSINESS_NUMBER_LENGTH || !/^[0-9]+$/.test(digits)) return 'WRONG_FORMAT';
  if (checkDigit(digits) !== Number(digits[9])) return 'CHECKSUM_MISMATCH';
  return null;
}

/** The arithmetic behind the check digit, step by step, for showing how it works. */
export interface ChecksumWorking {
  readonly products: readonly number[];
  readonly weightedSum: number;
  /** `⌊d₉ × 5 / 10⌋`, the carry of the ninth digit. */
  readonly carry: number;
  readonly total: number;
  readonly checkDigit: number;
}

export function checksumWorking(digits: string): ChecksumWorking {
  if (digits.length < CHECKSUM_WEIGHTS.length) throw new RangeError('Need at least nine digits');
  const products = CHECKSUM_WEIGHTS.map((weight, i) => Number(digits[i]) * weight);
  const weightedSum = products.reduce((sum, value) => sum + value, 0);
  const carry = Math.floor((Number(digits[8]) * 5) / 10);
  const total = weightedSum + carry;
  return { products, weightedSum, carry, total, checkDigit: (10 - (total % 10)) % 10 };
}

/** Computes the expected tenth digit for the first nine digits of [digits]. */
export function checkDigit(digits: string): number {
  return checksumWorking(digits).checkDigit;
}

/** Keeps at most ten ASCII digits of [input]: what a number field holds while typing. */
export function businessDigitsOf(input: string): string {
  return asciiDigits(input).slice(0, BUSINESS_NUMBER_LENGTH);
}

/** What is wrong once all ten digits are typed, or `null` before then. */
export function businessProblemWhileTyping(digits: string): BusinessNumberProblem | null {
  return digits.length === BUSINESS_NUMBER_LENGTH ? businessNumberProblem(digits) : null;
}

/** Formats a partially typed number (digits only) progressively as `123-45-67890`. */
export function formatBusinessDigits(digits: string): string {
  let out = '';
  [...digits.slice(0, BUSINESS_NUMBER_LENGTH)].forEach((char, index) => {
    if (index === 3 || index === 5) out += '-';
    out += char;
  });
  return out;
}

function stripSeparators(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const char = input[i]!;
    if (char !== '-' && !isKotlinWhitespace(char)) out += char;
  }
  return out;
}
