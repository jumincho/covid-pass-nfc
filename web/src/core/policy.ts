import {
  certificateDoses,
  toRecord,
  type ParsedCertificate,
  type VaccinationRecord,
} from './certificate';
import type { LocalDate } from './date';
import { namesMatch } from './name';

/** Days that must pass after the last dose of the primary series. */
export const WAITING_PERIOD_DAYS = 14;

export type InvalidReason =
  | { readonly reason: 'nameNotFound' }
  | { readonly reason: 'nameMismatch'; readonly nameOnCertificate: string }
  | { readonly reason: 'noDoseFound' }
  | { readonly reason: 'noDoseDate' }
  | { readonly reason: 'incompleteSeries'; readonly doses: number; readonly required: number };

export type PassStatus =
  | { readonly type: 'valid' }
  | { readonly type: 'notYetValid'; readonly validFrom: LocalDate; readonly daysRemaining: number }
  | ({ readonly type: 'invalid' } & InvalidReason);

/**
 * Evaluates a freshly parsed [certificate] for the visitor called [profileName]. The holder's
 * name must be on the certificate and must match the profile.
 */
export function evaluateCertificate(
  certificate: ParsedCertificate,
  profileName: string,
  today: LocalDate,
): PassStatus {
  const holder = certificate.holderName;
  if (holder === null) return { type: 'invalid', reason: 'nameNotFound' };
  if (!namesMatch(holder, profileName)) {
    return { type: 'invalid', reason: 'nameMismatch', nameOnCertificate: holder };
  }
  const record = toRecord(certificate);
  if (!record) {
    return { type: 'invalid', reason: certificateDoses(certificate) === 0 ? 'noDoseFound' : 'noDoseDate' };
  }
  return evaluateRecord(record, today);
}

/**
 * Korea's vaccine-pass rule as applied in 2021 and early 2022: the primary series counts from
 * fourteen days after its last dose, and a booster counts from the day it is given.
 */
export function evaluateRecord(record: VaccinationRecord, today: LocalDate): PassStatus {
  if (record.doses < record.primarySeriesDoses) {
    return { type: 'invalid', reason: 'incompleteSeries', doses: record.doses, required: record.primarySeriesDoses };
  }
  if (record.doses > record.primarySeriesDoses) return { type: 'valid' };
  const validFrom = record.lastDoseDate.plusDays(WAITING_PERIOD_DAYS);
  if (today.isBefore(validFrom)) {
    return { type: 'notYetValid', validFrom, daysRemaining: today.daysUntil(validFrom) };
  }
  return { type: 'valid' };
}
