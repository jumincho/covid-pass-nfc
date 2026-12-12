/**
 * A calendar date without a time zone, like `java.time.LocalDate`. Dates are kept as a
 * count of days since 1970-01-01 so that arithmetic never crosses a daylight-saving gap.
 */
export class LocalDate {
  private constructor(readonly epochDay: number) {}

  /** Returns the date, or `null` if the year, month and day do not form a real date. */
  static of(year: number, month: number, day: number): LocalDate | null {
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
    return new LocalDate(Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY));
  }

  static ofEpochDay(epochDay: number): LocalDate {
    return new LocalDate(epochDay);
  }

  /** Parses `YYYY-MM-DD`. Throws on anything else, like `LocalDate.parse`. */
  static parse(text: string): LocalDate {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    const date = match ? LocalDate.of(Number(match[1]), Number(match[2]), Number(match[3])) : null;
    if (!date) throw new RangeError(`Not a date: ${text}`);
    return date;
  }

  /** The date of [instant] (epoch milliseconds) in a zone [offsetMinutes] ahead of UTC. */
  static fromInstant(instant: number, offsetMinutes: number): LocalDate {
    return new LocalDate(Math.floor((instant + offsetMinutes * 60_000) / MS_PER_DAY));
  }

  get year(): number {
    return this.utc().getUTCFullYear();
  }

  get month(): number {
    return this.utc().getUTCMonth() + 1;
  }

  get day(): number {
    return this.utc().getUTCDate();
  }

  /** Day of the week, 0 for Sunday. */
  get dayOfWeek(): number {
    return this.utc().getUTCDay();
  }

  plusDays(days: number): LocalDate {
    return new LocalDate(this.epochDay + days);
  }

  isBefore(other: LocalDate): boolean {
    return this.epochDay < other.epochDay;
  }

  isAfter(other: LocalDate): boolean {
    return this.epochDay > other.epochDay;
  }

  equals(other: LocalDate | null | undefined): boolean {
    return other != null && other.epochDay === this.epochDay;
  }

  /** Whole days from this date to [other]. Negative if [other] is earlier. */
  daysUntil(other: LocalDate): number {
    return other.epochDay - this.epochDay;
  }

  /** Epoch milliseconds of this date's midnight in a zone [offsetMinutes] ahead of UTC. */
  startOfDay(offsetMinutes: number): number {
    return this.epochDay * MS_PER_DAY - offsetMinutes * 60_000;
  }

  toString(): string {
    const pad = (n: number, width: number) => String(n).padStart(width, '0');
    return `${pad(this.year, 4)}-${pad(this.month, 2)}-${pad(this.day, 2)}`;
  }

  private utc(): Date {
    return new Date(this.epochDay * MS_PER_DAY);
  }
}

const MS_PER_DAY = 86_400_000;

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
