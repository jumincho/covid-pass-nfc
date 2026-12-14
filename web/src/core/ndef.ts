import { encodeVenueTag, VENUE_MIME_TYPE, type VenueTag } from './venue';

/** The app's package name, carried by the Android Application Record. */
export const APP_PACKAGE = 'com.jumincho.cvpass';

/** Type name of an Android Application Record (TNF external). */
export const AAR_TYPE = 'android.com:pkg';

export const TNF_MIME_MEDIA = 0x02;
export const TNF_EXTERNAL_TYPE = 0x04;

/** One NDEF record, with the parts that make up its bytes. */
export interface NdefRecordLayout {
  readonly tnf: number;
  readonly type: Uint8Array;
  readonly payload: Uint8Array;
  /** The header byte: MB, ME, CF, SR, IL flags and the three TNF bits. */
  readonly header: number;
  readonly bytes: Uint8Array;
}

/** The NDEF message CV-PASS writes to a venue tag, laid out byte by byte. */
export interface VenueTagMessage {
  readonly records: readonly NdefRecordLayout[];
  readonly bytes: Uint8Array;
}

/**
 * Builds the same message as `VenueTagNfc.message` in the app: a MIME record with the venue
 * payload, then an Android Application Record so that a tap opens CV-PASS.
 */
export function venueTagMessage(tag: VenueTag): VenueTagMessage {
  const ascii = new TextEncoder();
  const definitions = [
    { tnf: TNF_MIME_MEDIA, type: ascii.encode(VENUE_MIME_TYPE), payload: encodeVenueTag(tag) },
    { tnf: TNF_EXTERNAL_TYPE, type: ascii.encode(AAR_TYPE), payload: ascii.encode(APP_PACKAGE) },
  ];
  const records = definitions.map((record, index) =>
    layoutRecord(record.tnf, record.type, record.payload, index === 0, index === definitions.length - 1),
  );
  return { records, bytes: concat(records.map((record) => record.bytes)) };
}

/** Lays out one record as NFC Forum NDEF 1.0 defines it, with no ID field. */
export function layoutRecord(
  tnf: number,
  type: Uint8Array,
  payload: Uint8Array,
  messageBegin: boolean,
  messageEnd: boolean,
): NdefRecordLayout {
  const shortRecord = payload.length < 256;
  const header = (messageBegin ? 0x80 : 0) | (messageEnd ? 0x40 : 0) | (shortRecord ? 0x10 : 0) | (tnf & 0x07);
  const payloadLength = shortRecord
    ? [payload.length]
    : [(payload.length >>> 24) & 0xff, (payload.length >>> 16) & 0xff, (payload.length >>> 8) & 0xff, payload.length & 0xff];
  const bytes = concat([Uint8Array.of(header, type.length, ...payloadLength), type, payload]);
  return { tnf, type, payload, header, bytes };
}

/** Usable NDEF bytes on common NTAG stickers, as Android's `Ndef.getMaxSize` reports them. */
export const NTAG_CAPACITY = [
  { name: 'NTAG213', bytes: 137 },
  { name: 'NTAG215', bytes: 496 },
  { name: 'NTAG216', bytes: 868 },
] as const;

/** Lowercase hex pairs separated by spaces. */
export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(' ');
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
