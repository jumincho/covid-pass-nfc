import { LocalDate } from './date';
import { collapseJavaSpaces, escapeRegExp, isKotlinWhitespace, JAVA_SPACE, kotlinLines, kotlinTrim } from './text';
import { primarySeriesDoses, VACCINES, type Vaccine } from './vaccine';

/** Korea's COVID-19 vaccination campaign began on this day. Earlier dates are not doses. */
export const CAMPAIGN_START = LocalDate.of(2021, 2, 26)!;

const S = JAVA_SPACE;
const INVISIBLE = /[​-‍﻿]/g;
const PLANNED = [new RegExp(`예${S}*정|예${S}*약`), /scheduled|appointment/i];
const DOSE_NUMBER = new RegExp(`(?<![0-9])([1-9])${S}*차(?!${S}*수)`, 'g');
const DOSE_LABEL = new RegExp(`차${S}*수${S}*:?${S}*([1-9])(?![0-9])`, 'g');
const DOSE_ENGLISH = new RegExp(
  `\\b(?:([1-9])(?:st|nd|rd|th)${S}*dose|doses?${S}*(?:no\\.?${S}*)?:?${S}*([1-9])(?![0-9]))`,
  'gi',
);
const BOOSTER = [new RegExp(`추${S}*가${S}*접${S}*종|부${S}*스${S}*터`), /booster/i];
const SERIES_COMPLETE = [new RegExp(`접${S}*종${S}*완${S}*료`), new RegExp(`fully${S}+vaccinated`, 'i')];
const DATE = new RegExp(
  `(20[0-9]{2})${S}*(?:[./-]|년)${S}*([0-9]{1,2})${S}*(?:[./-]|월)${S}*([0-9]{1,2})(?![0-9])`,
  'g',
);
const KOREAN_NAME_LABEL = new RegExp(
  `(?:성${S}*명|이${S}*름)${S}*(?:[(/]${S}*[Nn][Aa][Mm][Ee]${S}*\\)?)?${S}*:?${S}*([가-힣]{2,5})(?![가-힣])`,
);
const LATIN_NAME_LABEL = new RegExp(
  `\\b[Nn][Aa][Mm][Ee]${S}*:?${S}*([A-Z]{2,}(?:[ -][A-Z]{2,}){0,3})(?![A-Za-z])`,
);

const DOSE_KEYWORDS = ['접종', '차', 'vaccin', 'dose'];
const OTHER_DATE_KEYWORDS = [
  '발급', '출력', '생년', '생일', '조회', '기준', '유효', '만료',
  'birth', 'issue', 'print', 'valid', 'expir',
];

/** Particles and honorifics that may follow a Korean name (`홍길동님`, `홍길동의`). */
const NAME_SUFFIX = '(?:님|씨)?(?:의|은|는|이|가|을|를)?';

/** What the parser could read from a vaccination certificate. */
export interface ParsedCertificate {
  readonly holderName: string | null;
  /** Highest dose number printed (`2차 접종` gives 2), or 0. */
  readonly highestDose: number;
  readonly booster: boolean;
  readonly seriesComplete: boolean;
  readonly lastDoseDate: LocalDate | null;
  readonly vaccines: readonly Vaccine[];
}

/** Where a fact was found, so that the demo can highlight it in the text. */
export interface Evidence {
  readonly line: number;
  readonly start: number;
  readonly end: number;
  readonly kind: 'dose' | 'booster' | 'complete' | 'doseDate' | 'otherDate' | 'name' | 'vaccine' | 'planned';
}

/** A parsed certificate together with the normalised lines and the evidence for each fact. */
export interface CertificateReading {
  readonly certificate: ParsedCertificate;
  readonly lines: readonly string[];
  readonly evidence: readonly Evidence[];
}

/** Vaccination record: the only facts CV-PASS keeps. */
export interface VaccinationRecord {
  readonly doses: number;
  readonly primarySeriesDoses: number;
  readonly lastDoseDate: LocalDate;
}

export function certificatePrimarySeriesDoses(certificate: ParsedCertificate): number {
  return primarySeriesDoses(certificate.vaccines);
}

/**
 * Doses received. A booster counts as one dose beyond the primary series, and a bare
 * "vaccination complete" counts as the primary series only when no dose number is printed.
 */
export function certificateDoses(certificate: ParsedCertificate): number {
  const primary = certificatePrimarySeriesDoses(certificate);
  if (certificate.booster) return Math.max(certificate.highestDose, primary + 1);
  if (certificate.highestDose > 0) return certificate.highestDose;
  if (certificate.seriesComplete) return primary;
  return 0;
}

/** The facts worth keeping, or `null` if the dose count or the date is missing. */
export function toRecord(certificate: ParsedCertificate): VaccinationRecord | null {
  const date = certificate.lastDoseDate;
  const doses = certificateDoses(certificate);
  if (!date || doses < 1) return null;
  return { doses, primarySeriesDoses: certificatePrimarySeriesDoses(certificate), lastDoseDate: date };
}

/** Parses recognised [text], as `CertificateParser.parse` does in the app. */
export function parseCertificate(text: string, profileName: string | null, today: LocalDate): ParsedCertificate {
  return readCertificate(text, profileName, today).certificate;
}

/** Parses [text] and records where each fact came from. */
export function readCertificate(text: string, profileName: string | null, today: LocalDate): CertificateReading {
  const lines = normalizedLines(text);
  const evidence: Evidence[] = [];
  const isPlanned = (line: string) => PLANNED.some((re) => re.test(line));

  let highestDose = 0;
  let booster = false;
  let seriesComplete = false;
  lines.forEach((line, index) => {
    if (isPlanned(line)) {
      evidence.push({ line: index, start: 0, end: line.length, kind: 'planned' });
      return;
    }
    for (const match of doseMatches(line)) {
      highestDose = Math.max(highestDose, match.dose);
      evidence.push({ line: index, start: match.start, end: match.end, kind: 'dose' });
    }
    for (const re of BOOSTER) {
      const match = re.exec(line);
      if (match) {
        booster = true;
        evidence.push({ line: index, start: match.index, end: match.index + match[0].length, kind: 'booster' });
      }
    }
    for (const re of SERIES_COMPLETE) {
      const match = re.exec(line);
      if (match) {
        seriesComplete = true;
        evidence.push({ line: index, start: match.index, end: match.index + match[0].length, kind: 'complete' });
      }
    }
  });

  const dates = doseDates(lines, today, isPlanned, evidence);
  const lastDoseDate = dates.reduce<LocalDate | null>(
    (latest, date) => (latest === null || date.isAfter(latest) ? date : latest),
    null,
  );
  const holderName = findHolderName(lines, profileName, evidence);
  const vaccines = vaccinesIn(lines, evidence);
  return {
    certificate: { holderName, highestDose, booster, seriesComplete, lastDoseDate, vaccines },
    lines,
    evidence,
  };
}

function normalizedLines(text: string): string[] {
  const normalized = text.normalize('NFKC').replace(INVISIBLE, '');
  return kotlinLines(normalized)
    .map((line) => kotlinTrim(collapseJavaSpaces(line)))
    .filter((line) => line.length > 0);
}

function doseMatches(line: string): { dose: number; start: number; end: number }[] {
  const found: { dose: number; start: number; end: number }[] = [];
  for (const re of [DOSE_NUMBER, DOSE_LABEL, DOSE_ENGLISH]) {
    for (const match of line.matchAll(re)) {
      const digit = match[1] ?? match[2];
      if (digit) found.push({ dose: Number(digit), start: match.index, end: match.index + match[0].length });
    }
  }
  return found;
}

function vaccinesIn(lines: readonly string[], evidence: Evidence[]): Vaccine[] {
  const compact = lines.join('').replaceAll(' ', '').toLowerCase();
  const vaccines = VACCINES.filter((v) => v.keywords.some((k) => compact.includes(k))).map((v) => v.id);
  lines.forEach((line, index) => {
    const lower = line.toLowerCase();
    for (const v of VACCINES) {
      for (const keyword of v.keywords) {
        const at = lower.indexOf(keyword);
        if (at >= 0) evidence.push({ line: index, start: at, end: at + keyword.length, kind: 'vaccine' });
      }
    }
  });
  return vaccines;
}

function findHolderName(lines: readonly string[], profileName: string | null, evidence: Evidence[]): string | null {
  if (profileName !== null) {
    const pattern = namePattern(profileName);
    if (pattern) {
      let found = false;
      lines.forEach((line, index) => {
        const match = pattern.exec(line);
        if (match) {
          found = true;
          evidence.push({ line: index, start: match.index, end: match.index + match[0].length, kind: 'name' });
        }
      });
      if (found) return profileName;
    }
  }
  const joined = lines.join(' ');
  const labelled = KOREAN_NAME_LABEL.exec(joined) ?? LATIN_NAME_LABEL.exec(joined);
  if (!labelled) return null;
  const name = labelled[1]!;
  lines.forEach((line, index) => {
    const at = line.indexOf(name);
    if (at >= 0) evidence.push({ line: index, start: at, end: at + name.length, kind: 'name' });
  });
  return name;
}

/** Matches [name] as a word of its own, tolerating spaces inside it. */
function namePattern(name: string): RegExp | null {
  const letters = name.split('').filter((c) => !isKotlinWhitespace(c));
  if (letters.length < 2) return null;
  const body = letters.map(escapeRegExp).join(`${S}*`);
  return new RegExp(`(?<!\\p{L})${body}${NAME_SUFFIX}(?!\\p{L})`, 'iu');
}

function doseDates(
  lines: readonly string[],
  today: LocalDate,
  isPlanned: (line: string) => boolean,
  evidence: Evidence[],
): LocalDate[] {
  const dates: LocalDate[] = [];
  lines.forEach((line, index) => {
    if (isPlanned(line)) return;
    const matches = [...line.matchAll(DATE)];
    const above = index > 0 ? lines[index - 1]! : null;
    const labelAbove = above !== null && !new RegExp(DATE.source).test(above) ? above : null;
    matches.forEach((match, i) => {
      const date = LocalDate.of(Number(match[1]), Number(match[2]), Number(match[3]));
      if (!date) return;
      const start = match.index;
      const end = start + match[0].length;
      const previous = matches[i - 1];
      const next = matches[i + 1];
      const before = line.slice(previous ? previous.index + previous[0].length : 0, start);
      const after = line.slice(end, next ? next.index : line.length);
      const isDoseDate =
        classifyLabel(before, true) ??
        classifyLabel(after, false) ??
        (labelAbove !== null ? classifyLabel(labelAbove, true) : null) ??
        true;
      const inRange = !date.isBefore(CAMPAIGN_START) && !date.isAfter(today);
      evidence.push({ line: index, start, end, kind: isDoseDate && inRange ? 'doseDate' : 'otherDate' });
      if (isDoseDate && inRange) dates.push(date);
    });
  });
  return dates;
}

/**
 * Decides whether [label] marks a date as a dose date (`true`), as another kind of date
 * (`false`) or says nothing (`null`). The keyword closest to the date wins.
 */
function classifyLabel(label: string, precedesDate: boolean): boolean | null {
  const text = label.toLowerCase();
  const closest = (keywords: readonly string[]): number | null => {
    const positions = keywords
      .map((k) => (precedesDate ? text.lastIndexOf(k) : text.indexOf(k)))
      .filter((p) => p >= 0);
    if (positions.length === 0) return null;
    return precedesDate ? Math.max(...positions) : Math.min(...positions);
  };
  const dose = closest(DOSE_KEYWORDS);
  const other = closest(OTHER_DATE_KEYWORDS);
  if (dose === null && other === null) return null;
  if (dose === null) return false;
  if (other === null) return true;
  return precedesDate ? dose > other : dose < other;
}
