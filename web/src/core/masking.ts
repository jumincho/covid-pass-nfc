import type { PhoneNumber } from './phone';
import { kotlinTrim } from './text';

/** Masks all but the first and last character: `홍길동` becomes `홍*동`, `이준` becomes `이*`. */
export function maskName(name: string): string {
  const trimmed = kotlinTrim(name);
  switch (trimmed.length) {
    case 0:
      return '';
    case 1:
      return '*';
    case 2:
      return `${trimmed[0]}*`;
    default: {
      const middle = trimmed
        .slice(1, -1)
        .split('')
        .map((c) => (c === ' ' ? ' ' : '*'))
        .join('');
      return `${trimmed[0]}${middle}${trimmed[trimmed.length - 1]}`;
    }
  }
}

/** Masks the middle group of [phone]: `010-****-5678`, or `011-***-4567` for ten digits. */
export function maskPhone(phone: PhoneNumber): string {
  const { digits } = phone;
  return `${digits.slice(0, 3)}-${'*'.repeat(digits.length - 7)}-${digits.slice(-4)}`;
}
