import { describe, expect, it } from 'vitest';
import { parseBusinessNumber } from '../src/core/business';
import { layoutRecord, toHex, venueTagMessage } from '../src/core/ndef';

const cafe = { businessNumber: parseBusinessNumber('124-81-00998')!, name: '카페 전주' };

describe('venue tag message', () => {
  it('starts with a short MIME record that begins the message', () => {
    const [mime] = venueTagMessage(cafe).records;
    // MB and SR set, TNF 0x02. Type length 37, payload length 48.
    expect(toHex(mime!.bytes.slice(0, 3))).toBe('92 25 30');
    expect(new TextDecoder().decode(mime!.type)).toBe('application/vnd.jumincho.cvpass.venue');
  });

  it('ends with an Android Application Record', () => {
    const [, aar] = venueTagMessage(cafe).records;
    // ME and SR set, TNF 0x04 (external type). Type length 15, payload length 19.
    expect(toHex(aar!.bytes.slice(0, 3))).toBe('54 0f 13');
    expect(new TextDecoder().decode(aar!.payload)).toBe('com.jumincho.cvpass');
  });

  it('is about 125 bytes for a short venue name, as the README says', () => {
    expect(venueTagMessage(cafe).bytes.length).toBe(125);
  });

  it('uses a four-byte payload length for long payloads', () => {
    const record = layoutRecord(0x02, new Uint8Array(1), new Uint8Array(300), true, true);
    expect(toHex(record.bytes.slice(0, 6))).toBe('c2 01 00 00 01 2c');
    expect(record.bytes.length).toBe(6 + 1 + 300);
  });
});
