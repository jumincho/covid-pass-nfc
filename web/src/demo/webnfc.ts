import { APP_PACKAGE, AAR_TYPE } from '../core/ndef';
import { decodeVenueTag, encodeVenueTag, VENUE_MIME_TYPE, type VenueTag } from '../core/venue';

/** The parts of the Web NFC API this page uses. Only Chrome on Android ships it. */
interface NdefRecordInit {
  recordType: string;
  mediaType?: string;
  data: Uint8Array;
}

interface NdefRecord {
  readonly recordType: string;
  readonly mediaType?: string;
  readonly data?: DataView;
}

interface NdefReadingEvent extends Event {
  readonly message: { readonly records: readonly NdefRecord[] };
}

interface NdefReader extends EventTarget {
  write(message: { records: NdefRecordInit[] }, options?: { signal?: AbortSignal }): Promise<void>;
  scan(options?: { signal?: AbortSignal }): Promise<void>;
  onreading: ((event: NdefReadingEvent) => void) | null;
  onreadingerror: ((event: Event) => void) | null;
}

declare global {
  interface Window {
    NDEFReader?: new () => NdefReader;
  }
}

export function webNfcAvailable(): boolean {
  return typeof window.NDEFReader === 'function';
}

/** Writes the same two records as `VenueTagNfc.message` in the app. */
export async function writeVenueTag(tag: VenueTag, signal: AbortSignal): Promise<void> {
  const reader = new window.NDEFReader!();
  await reader.write(
    {
      records: [
        { recordType: 'mime', mediaType: VENUE_MIME_TYPE, data: new Uint8Array(encodeVenueTag(tag)) },
        { recordType: AAR_TYPE, data: new TextEncoder().encode(APP_PACKAGE) },
      ],
    },
    { signal },
  );
}

export type ScanResult =
  | { readonly type: 'venue'; readonly tag: VenueTag }
  | { readonly type: 'problem'; readonly reason: 'notCvPass' | 'unsupported' | 'readFailed' };

/** Waits for one tag and decodes it the way `CheckInViewModel` does. */
export async function scanVenueTag(signal: AbortSignal): Promise<ScanResult> {
  const reader = new window.NDEFReader!();
  await reader.scan({ signal });
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    reader.onreadingerror = () => resolve({ type: 'problem', reason: 'readFailed' });
    reader.onreading = (event) => {
      const record = event.message.records.find(
        (candidate) => candidate.recordType === 'mime' && candidate.mediaType === VENUE_MIME_TYPE,
      );
      if (!record?.data) {
        resolve({ type: 'problem', reason: 'notCvPass' });
        return;
      }
      const bytes = new Uint8Array(record.data.buffer, record.data.byteOffset, record.data.byteLength);
      const decoded = decodeVenueTag(bytes);
      if (decoded.type === 'success') resolve({ type: 'venue', tag: decoded.tag });
      else resolve({ type: 'problem', reason: decoded.type === 'unsupportedVersion' ? 'unsupported' : 'notCvPass' });
    };
  });
}
