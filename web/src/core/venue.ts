import { parseBusinessNumber, type BusinessNumber } from './business';
import { intOrNull, JsonSyntaxError, parseJson, type JsonValue } from './json';
import { collapseJavaSpaces, isIsoControl, kotlinTrim } from './text';

/** MIME type of the NDEF record that holds the venue payload. */
export const VENUE_MIME_TYPE = 'application/vnd.jumincho.cvpass.venue';

/** Payload format written by this version of the app. */
export const VENUE_TAG_VERSION = 1;

/** Larger payloads are rejected before parsing. Real ones are well under 200 bytes. */
export const VENUE_MAX_PAYLOAD_BYTES = 512;

/** Longest accepted venue name, in characters. */
export const VENUE_MAX_NAME_LENGTH = 30;

/** What a venue's NFC tag identifies: the business and the name visitors see on check-in. */
export interface VenueTag {
  readonly businessNumber: BusinessNumber;
  readonly name: string;
}

export type VenueTagMalformedReason =
  | 'TOO_LARGE'
  | 'NOT_UTF8'
  | 'NOT_JSON'
  | 'BAD_VERSION'
  | 'BAD_BUSINESS_NUMBER'
  | 'BAD_NAME';

export type VenueTagDecoding =
  | { readonly type: 'success'; readonly tag: VenueTag }
  | { readonly type: 'unsupportedVersion'; readonly version: number }
  | { readonly type: 'malformed'; readonly reason: VenueTagMalformedReason };

/**
 * Returns [input] trimmed with inner whitespace collapsed, or `null` if it is blank, longer
 * than thirty characters or contains control characters.
 */
export function normalizeVenueName(input: string): string | null {
  const name = collapseJavaSpaces(kotlinTrim(input));
  const acceptable =
    name.length > 0 && name.length <= VENUE_MAX_NAME_LENGTH && !name.split('').some(isIsoControl);
  return acceptable ? name : null;
}

/** Encodes [tag] as compact UTF-8 JSON, for example `{"v":1,"id":"1248100998","name":"카페 전주"}`. */
export function encodeVenueTag(tag: VenueTag): Uint8Array {
  return new TextEncoder().encode(venuePayloadText(tag));
}

/** The payload as text, before UTF-8 encoding. */
export function venuePayloadText(tag: VenueTag): string {
  return `{"v":${VENUE_TAG_VERSION},"id":${JSON.stringify(tag.businessNumber.digits)},"name":${JSON.stringify(tag.name)}}`;
}

/** Decodes and validates a payload read from a tag. Never throws. */
export function decodeVenueTag(payload: Uint8Array): VenueTagDecoding {
  if (payload.length > VENUE_MAX_PAYLOAD_BYTES) return malformed('TOO_LARGE');
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(payload);
  } catch {
    return malformed('NOT_UTF8');
  }
  let root: JsonValue;
  try {
    root = parseJson(text);
  } catch (error) {
    if (error instanceof JsonSyntaxError) return malformed('NOT_JSON');
    throw error;
  }
  if (root.kind !== 'object') return malformed('NOT_JSON');

  const versionField = root.entries.get('v');
  const version = versionField?.kind === 'number' ? intOrNull(versionField) : null;
  if (version === null) return malformed('BAD_VERSION');
  if (version > VENUE_TAG_VERSION) return { type: 'unsupportedVersion', version };
  if (version < VENUE_TAG_VERSION) return malformed('BAD_VERSION');

  const idField = root.entries.get('id');
  const businessNumber = idField?.kind === 'string' ? parseBusinessNumber(idField.value) : null;
  if (!businessNumber) return malformed('BAD_BUSINESS_NUMBER');
  const nameField = root.entries.get('name');
  const name = nameField?.kind === 'string' ? normalizeVenueName(nameField.value) : null;
  if (name === null) return malformed('BAD_NAME');
  return { type: 'success', tag: { businessNumber, name } };
}

function malformed(reason: VenueTagMalformedReason): VenueTagDecoding {
  return { type: 'malformed', reason };
}
