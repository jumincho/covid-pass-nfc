import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  businessDigitsOf,
  businessNumberProblem,
  businessProblemWhileTyping,
  formatBusinessDigits,
  parseBusinessNumber,
} from '../src/core/business';
import { certificateDoses, certificatePrimarySeriesDoses, parseCertificate } from '../src/core/certificate';
import { DUPLICATE_WINDOW_MS, isDuplicateCheckIn, RETENTION_MS, retentionCutoff } from '../src/core/checkin';
import { LocalDate } from '../src/core/date';
import { maskName, maskPhone } from '../src/core/masking';
import { namesMatch, normalizePersonName } from '../src/core/name';
import { formatPhoneDigits, parsePhoneNumber, phoneDigitsOf } from '../src/core/phone';
import { evaluateCertificate, evaluateRecord, type PassStatus } from '../src/core/policy';
import { decodeVenueTag, encodeVenueTag, normalizeVenueName, type VenueTagDecoding } from '../src/core/venue';

/* The same files drive SharedVectorsTest in the Kotlin :core module. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;
type Case = Record<string, Json>;

function load(name: string): Json {
  const url = new URL(`../../spec/vectors/${name}`, import.meta.url);
  return JSON.parse(readFileSync(fileURLToPath(url), 'utf8'));
}

function statusJson(status: PassStatus): Json {
  if (status.type === 'notYetValid') {
    return { type: status.type, validFrom: status.validFrom.toString(), daysRemaining: status.daysRemaining };
  }
  return { ...status };
}

function decodingJson(result: VenueTagDecoding): Json {
  switch (result.type) {
    case 'success':
      return { type: 'success', id: result.tag.businessNumber.digits, name: result.tag.name };
    case 'unsupportedVersion':
      return { type: result.type, version: result.version };
    case 'malformed':
      return { type: result.type, reason: result.reason };
  }
}

function hex(text: string): Uint8Array {
  return Uint8Array.from(text.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}

describe('business numbers', () => {
  const vectors = load('business-number.json');
  it.each<Case>(vectors.parse)('parses $input', (c) => {
    expect(businessNumberProblem(c.input)).toBe(c.problem ?? null);
    const number = parseBusinessNumber(c.input);
    expect(number?.digits ?? null).toBe(c.digits ?? null);
    expect(number?.formatted ?? null).toBe(c.formatted ?? null);
  });
  it.each<Case>(vectors.digitsOf)('keeps the digits of $input', (c) => {
    expect(businessDigitsOf(c.input)).toBe(c.digits);
  });
  it.each<Case>(vectors.problemWhileTyping)('flags $digits while typing', (c) => {
    expect(businessProblemWhileTyping(c.digits)).toBe(c.problem);
  });
  it.each<Case>(vectors.formatPartial)('formats $digits', (c) => {
    expect(formatBusinessDigits(c.digits)).toBe(c.formatted);
  });
});

describe('phone numbers', () => {
  const vectors = load('phone-number.json');
  it.each<Case>(vectors.parse)('parses $input', (c) => {
    const phone = parsePhoneNumber(c.input);
    expect(phone?.digits ?? null).toBe(c.digits);
    expect(phone?.formatted ?? null).toBe(c.formatted ?? null);
  });
  it.each<Case>(vectors.digitsOf)('keeps the digits of $input', (c) => {
    expect(phoneDigitsOf(c.input)).toBe(c.digits);
  });
  it.each<Case>(vectors.formatPartial)('formats $digits', (c) => {
    expect(formatPhoneDigits(c.digits)).toBe(c.formatted);
  });
});

describe('person names', () => {
  const vectors = load('person-name.json');
  it.each<Case>(vectors.normalize)('normalizes $input', (c) => {
    expect(normalizePersonName(c.input)).toBe(c.name);
  });
  it.each<Case>(vectors.matches)('compares $a and $b', (c) => {
    expect(namesMatch(c.a, c.b)).toBe(c.match);
  });
});

describe('masking', () => {
  const vectors = load('masking.json');
  it.each<Case>(vectors.name)('masks the name $input', (c) => {
    expect(maskName(c.input)).toBe(c.masked);
  });
  it.each<Case>(vectors.phone)('masks the phone $input', (c) => {
    expect(maskPhone(parsePhoneNumber(c.input)!)).toBe(c.masked);
  });
});

describe('venue tags', () => {
  const vectors = load('venue-tag.json');
  it.each<Case>(vectors.normalizeName)('normalizes $input', (c) => {
    expect(normalizeVenueName(c.input)).toBe(c.name);
  });
  it.each<Case>(vectors.encode)('encodes $name', (c) => {
    const tag = { businessNumber: parseBusinessNumber(c.id)!, name: c.name };
    expect(new TextDecoder().decode(encodeVenueTag(tag))).toBe(c.payload);
  });
  it.each<Case>(vectors.decode)('decodes case %#', (c) => {
    const payload = c.payloadUtf8 !== undefined ? new TextEncoder().encode(c.payloadUtf8) : hex(c.payloadHex);
    expect(decodingJson(decodeVenueTag(payload))).toEqual(c.result);
  });
});

describe('certificates', () => {
  it.each<Case>(load('certificate.json'))('$case', (c) => {
    const today = LocalDate.parse(c.today);
    const certificate = parseCertificate(c.text, c.profileName, today);
    expect({
      holderName: certificate.holderName,
      highestDose: certificate.highestDose,
      booster: certificate.booster,
      seriesComplete: certificate.seriesComplete,
      lastDoseDate: certificate.lastDoseDate?.toString() ?? null,
      vaccines: [...certificate.vaccines],
      primarySeriesDoses: certificatePrimarySeriesDoses(certificate),
      doses: certificateDoses(certificate),
    }).toEqual(c.parsed);
    if (c.profileName !== null) {
      expect(statusJson(evaluateCertificate(certificate, c.profileName, today))).toEqual(c.status);
    }
  });
});

describe('pass policy', () => {
  it.each<Case>(load('pass-policy.json'))('evaluates $doses of $primarySeriesDoses doses on $today', (c) => {
    const record = { doses: c.doses, primarySeriesDoses: c.primarySeriesDoses, lastDoseDate: LocalDate.parse(c.lastDoseDate) };
    expect(statusJson(evaluateRecord(record, LocalDate.parse(c.today)))).toEqual(c.status);
  });
});

describe('check-in rules', () => {
  const vectors = load('check-in.json');
  it('uses the same duplicate window and retention period', () => {
    expect(DUPLICATE_WINDOW_MS).toBe(vectors.duplicateWindowMinutes * 60_000);
    expect(RETENTION_MS).toBe(vectors.retentionDays * 86_400_000);
  });
  it.each<Case>(vectors.duplicate)('treats $previous then $now', (c) => {
    const previous = c.previous === null ? null : Date.parse(c.previous);
    expect(isDuplicateCheckIn(previous, Date.parse(c.now))).toBe(c.duplicate);
  });
  it.each<Case>(vectors.retention)('cuts off at $now', (c) => {
    expect(retentionCutoff(Date.parse(c.now))).toBe(Date.parse(c.cutoff));
  });
});
