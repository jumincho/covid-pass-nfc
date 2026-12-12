import { businessDigitsOf, parseBusinessNumber } from '../core/business';
import { readCertificate, type CertificateReading } from '../core/certificate';
import { isDuplicateCheckIn, retentionCutoff } from '../core/checkin';
import { LocalDate } from '../core/date';
import { normalizePersonName } from '../core/name';
import { parsePhoneNumber, phoneDigitsOf, type PhoneNumber } from '../core/phone';
import { evaluateCertificate, type PassStatus } from '../core/policy';
import { normalizeVenueName, type VenueTag } from '../core/venue';
import { certificateSample, type SampleId } from './samples';

const MS_PER_DAY = 86_400_000;

/** A line in a venue's visitor log. */
export interface CheckInRecord {
  readonly id: string;
  readonly venueId: string;
  readonly venueName: string;
  readonly name: string;
  readonly phone: PhoneNumber;
  readonly at: number;
}

export type TapResult =
  | { readonly type: 'checkedIn'; readonly record: CheckInRecord }
  | { readonly type: 'already'; readonly previous: CheckInRecord }
  | { readonly type: 'passRequired'; readonly status: PassStatus | null }
  | { readonly type: 'profileMissing' }
  | { readonly type: 'tagProblem'; readonly reason: 'notCvPass' | 'unsupported' | 'readFailed' };

export interface DemoState {
  businessDigits: string;
  venueNameInput: string;
  nameInput: string;
  phoneDigits: string;
  certificateText: string;
  sample: SampleId | null;
  today: LocalDate;
  /** Minutes since midnight on [today]. */
  minutes: number;
  checkIns: CheckInRecord[];
  lastResult: TapResult | null;
  inspectorUnlocked: boolean;
  inspectorDate: LocalDate;
  revealed: Set<string>;
  purged: number;
  sound: boolean;
}

/** The competition day, when the demo starts. */
export const DEMO_START = LocalDate.of(2021, 11, 26)!;
const DEFAULT_NAME = '홍길동';

/** Synthetic visitors already in the café's log, so the inspector has something to read. */
const SEED_VISITORS: ReadonlyArray<{ days: number; time: string; name: string; phone: string }> = [
  { days: 0, time: '09:41', name: '김민지', phone: '01024813579' },
  { days: 0, time: '11:05', name: '박서준', phone: '01073501846' },
  { days: 0, time: '12:48', name: '이수아', phone: '01051629073' },
  { days: -1, time: '18:22', name: '최도윤', phone: '01030946721' },
  { days: -6, time: '15:10', name: '정하은', phone: '01088264410' },
  { days: -27, time: '13:30', name: '강지호', phone: '01066172058' },
];

/** Seeded entries belong to whichever venue the demo has registered. */
export const SEED_VENUE = 'seed';

export function initialState(): DemoState {
  const checkIns = SEED_VISITORS.map((seed, index) => {
    const [hours, minutes] = seed.time.split(':').map(Number) as [number, number];
    return {
      id: `seed-${index}`,
      venueId: SEED_VENUE,
      venueName: '',
      name: seed.name,
      phone: parsePhoneNumber(seed.phone)!,
      at: instantOf(DEMO_START.plusDays(seed.days), hours * 60 + minutes),
    };
  });
  return {
    businessDigits: '1234567891',
    venueNameInput: '카페 전주',
    nameInput: DEFAULT_NAME,
    phoneDigits: '01012345678',
    certificateText: certificateSample('pfizer', DEFAULT_NAME),
    sample: 'pfizer',
    today: DEMO_START,
    minutes: 14 * 60 + 2,
    checkIns,
    lastResult: null,
    inspectorUnlocked: false,
    inspectorDate: DEMO_START,
    revealed: new Set(),
    purged: 0,
    sound: true,
  };
}

export function instantOf(date: LocalDate, minutes: number): number {
  return date.epochDay * MS_PER_DAY + minutes * 60_000;
}

export function dateOf(instant: number): LocalDate {
  return LocalDate.ofEpochDay(Math.floor(instant / MS_PER_DAY));
}

export function timeOf(instant: number): string {
  const minutes = Math.floor((((instant % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY) / 60_000);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function now(state: DemoState): number {
  return instantOf(state.today, state.minutes);
}

export function venueOf(state: DemoState): VenueTag | null {
  const businessNumber = parseBusinessNumber(state.businessDigits);
  const name = normalizeVenueName(state.venueNameInput);
  return businessNumber && name ? { businessNumber, name } : null;
}

export interface Profile {
  readonly name: string;
  readonly phone: PhoneNumber;
}

export function profileOf(state: DemoState): Profile | null {
  const name = normalizePersonName(state.nameInput);
  const phone = parsePhoneNumber(state.phoneDigits);
  return name && phone ? { name, phone } : null;
}

export function readingOf(state: DemoState): CertificateReading {
  return readCertificate(state.certificateText, profileOf(state)?.name ?? null, state.today);
}

/** The pass verdict for today, or `null` until the profile is complete. */
export function passStatusOf(state: DemoState): PassStatus | null {
  const profile = profileOf(state);
  if (!profile) return null;
  return evaluateCertificate(readingOf(state).certificate, profile.name, state.today);
}

/** The visitor's own check-ins, newest first. */
export function visitsOf(state: DemoState): CheckInRecord[] {
  return state.checkIns.filter((record) => !record.id.startsWith('seed-')).sort((a, b) => b.at - a.at);
}

/** The log an inspector sees for the registered venue on [date], in time order. */
export function logOf(state: DemoState, date: LocalDate): CheckInRecord[] {
  const venue = venueOf(state);
  if (!venue) return [];
  return state.checkIns
    .filter((record) => record.venueId === SEED_VENUE || record.venueId === venue.businessNumber.digits)
    .filter((record) => dateOf(record.at).equals(date))
    .sort((a, b) => a.at - b.at);
}

/** Checks the visitor in, in the order `CheckInService.checkIn` does in the app. */
export function tap(state: DemoState, venue: VenueTag | null = venueOf(state)): TapResult | null {
  if (!venue) return null;
  const profile = profileOf(state);
  if (!profile) return { type: 'profileMissing' };
  const status = passStatusOf(state);
  if (status?.type !== 'valid') return { type: 'passRequired', status };
  const at = now(state);
  const previous = visitsOf(state).find((record) => record.venueId === venue.businessNumber.digits) ?? null;
  if (previous && isDuplicateCheckIn(previous.at, at)) return { type: 'already', previous };
  const record: CheckInRecord = {
    id: `visit-${at}-${state.checkIns.length}`,
    venueId: venue.businessNumber.digits,
    venueName: venue.name,
    name: profile.name,
    phone: profile.phone,
    at,
  };
  state.checkIns.push(record);
  return { type: 'checkedIn', record };
}

/** Moves the clock and deletes entries past the four-week retention, as the app does on launch. */
export function advance(state: DemoState, minutes: number): void {
  const total = state.minutes + minutes;
  const days = Math.floor(total / 1440);
  state.today = state.today.plusDays(days);
  state.minutes = total - days * 1440;
  purge(state);
}

export function setToday(state: DemoState, date: LocalDate): void {
  state.today = date;
  purge(state);
}

function purge(state: DemoState): void {
  const cutoff = retentionCutoff(now(state));
  const before = state.checkIns.length;
  state.checkIns = state.checkIns.filter((record) => record.at >= cutoff);
  state.purged += before - state.checkIns.length;
}

export function cutoffOf(state: DemoState): number {
  return retentionCutoff(now(state));
}

export { businessDigitsOf, phoneDigitsOf };
