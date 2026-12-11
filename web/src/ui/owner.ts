import {
  businessDigitsOf,
  businessProblemWhileTyping,
  CHECKSUM_WEIGHTS,
  checksumWorking,
  formatBusinessDigits,
} from '../core/business';
import { NTAG_CAPACITY, toHex, venueTagMessage, type NdefRecordLayout } from '../core/ndef';
import { normalizeVenueName, VENUE_MAX_NAME_LENGTH } from '../core/venue';
import { venueOf } from '../demo/state';
import { webNfcAvailable, writeVenueTag } from '../demo/webnfc';
import { fill, h } from './dom';
import { field, setMessage, type AppContext, type Part } from './context';

/** Step 1: the owner registers the venue and sees exactly what goes on the tag. */
export function ownerStep(app: AppContext): Part {
  const { state, t } = app;

  const number = field({
    label: t.businessNumber,
    value: formatBusinessDigits(state.businessDigits),
    hint: t.businessNumberHint,
    inputMode: 'numeric',
    maxLength: 12,
    onInput: (input) => {
      state.businessDigits = businessDigitsOf(input.value);
      input.value = formatBusinessDigits(state.businessDigits);
      app.changed();
    },
  });
  const name = field({
    label: t.venueName,
    value: state.venueNameInput,
    maxLength: 40,
    onInput: (input) => {
      state.venueNameInput = input.value;
      app.changed();
    },
  });

  const nts = h('p', { class: 'note' }, h('span', { class: 'badge badge-wait' }, t.ntsBadge), ' ', t.ntsNote);

  const writeStatus = h('p', { class: 'note', role: 'status' });
  const writeButton = h('button', { class: 'pixel-button', type: 'button' }, t.nfcWrite);
  let writing: AbortController | null = null;
  writeButton.addEventListener('click', async () => {
    const venue = venueOf(state);
    if (!venue || !webNfcAvailable()) return;
    writing?.abort();
    writing = new AbortController();
    writeStatus.textContent = t.nfcWriteWaiting;
    try {
      await writeVenueTag(venue, writing.signal);
      writeStatus.textContent = t.nfcWriteDone;
    } catch (error) {
      writeStatus.textContent = t.nfcWriteFailed(error instanceof Error ? error.message : String(error));
    }
  });
  if (!webNfcAvailable()) {
    writeButton.disabled = true;
    writeStatus.textContent = t.nfcWriteUnsupported;
  }

  const checksum = h('div', { class: 'readout-body' });
  const ndef = h('div', { class: 'readout-body' });

  const element = h(
    'div',
    { class: 'step-grid' },
    h(
      'div',
      { class: 'step-inputs' },
      number.wrapper,
      nts,
      name.wrapper,
      h('div', { class: 'nfc-action' }, writeButton, writeStatus),
    ),
    h(
      'div',
      { class: 'step-outputs' },
      h('section', { class: 'readout', 'aria-label': t.checksumTitle }, h('h3', { class: 'readout-title' }, t.checksumTitle), checksum),
      h('section', { class: 'readout', 'aria-label': t.ndefTitle }, h('h3', { class: 'readout-title' }, t.ndefTitle), ndef),
    ),
  );

  function refresh(): void {
    const digits = state.businessDigits;
    const problem = businessProblemWhileTyping(digits);
    if (problem === 'CHECKSUM_MISMATCH') setMessage(number.message, number.input, t.businessChecksum, true);
    else if (digits.length < 10 && document.activeElement !== number.input && digits.length > 0)
      setMessage(number.message, number.input, t.businessFormat, true);
    else setMessage(number.message, number.input, t.businessNumberHint, false);

    const normalized = normalizeVenueName(state.venueNameInput);
    if (!normalized) setMessage(name.message, name.input, t.venueNameError(VENUE_MAX_NAME_LENGTH), true);
    else if (normalized !== state.venueNameInput) setMessage(name.message, name.input, t.venueNameNormalized(normalized), false);
    else setMessage(name.message, name.input, '', false);

    renderChecksum(checksum, digits, app);
    renderNdef(ndef, app);
    if (webNfcAvailable()) writeButton.disabled = venueOf(state) === null;
  }

  number.input.addEventListener('blur', refresh);
  refresh();
  return { element, refresh };
}

function renderChecksum(target: HTMLElement, digits: string, app: AppContext): void {
  const { t } = app;
  const cells = Array.from({ length: 10 }, (_, i) => digits[i] ?? '');
  const working = digits.length >= 9 ? checksumWorking(digits) : null;
  const row = (label: string, values: Array<string | number>, className: string) =>
    h(
      'div',
      { class: `checksum-row ${className}`, role: 'row' },
      h('span', { class: 'checksum-label', role: 'rowheader' }, label),
      ...values.map((value, index) =>
        h('span', { class: `checksum-cell${index === 9 ? ' is-check' : ''}`, role: 'cell' }, String(value)),
      ),
    );
  const products = cells.map((digit, i) => {
    const weight = CHECKSUM_WEIGHTS[i];
    if (weight === undefined || digit === '') return '';
    return Number(digit) * weight;
  });
  const table = h(
    'div',
    { class: 'checksum', role: 'table', 'aria-label': t.checksumTitle },
    row(t.checksumDigit, cells, 'is-digits'),
    row(t.checksumWeight, [...CHECKSUM_WEIGHTS, ''], 'is-weights'),
    row(t.checksumProduct, products, 'is-products'),
  );

  let verdict: HTMLElement;
  if (working && digits.length === 10) {
    const matches = working.checkDigit === Number(digits[9]);
    verdict = h(
      'p',
      { class: `checksum-verdict ${matches ? 'is-ok' : 'is-bad'}` },
      h('span', { class: 'checksum-sum' }, t.checksumSum(working.weightedSum, working.carry, working.total)),
      h('strong', {}, t.checksumExpected(working.checkDigit)),
      h('span', {}, matches ? t.checksumMatch : t.checksumMismatch(digits[9] ?? '')),
    );
  } else if (working) {
    verdict = h(
      'p',
      { class: 'checksum-verdict' },
      h('span', { class: 'checksum-sum' }, t.checksumSum(working.weightedSum, working.carry, working.total)),
      h('strong', {}, t.checksumExpected(working.checkDigit)),
    );
  } else {
    verdict = h('p', { class: 'checksum-verdict' }, t.checksumWaiting(digits.length));
  }
  fill(target, h('p', { class: 'readout-note' }, t.checksumExplain), table, verdict);
}

function renderNdef(target: HTMLElement, app: AppContext): void {
  const { t, state } = app;
  const venue = venueOf(state);
  if (!venue) {
    fill(target, h('p', { class: 'readout-note' }, t.ndefExplain), h('p', { class: 'empty' }, t.ndefInvalid));
    return;
  }
  const message = venueTagMessage(venue);
  const records = message.records.map((record, index) =>
    recordView(record, index === 0 ? t.ndefRecordVenue : t.ndefRecordApp, index + 1, app),
  );
  const total = message.bytes.length;
  const capacity = h(
    'ul',
    { class: 'capacity' },
    ...NTAG_CAPACITY.map((chip) => {
      const fits = total <= chip.bytes;
      const ratio = Math.min(1, total / chip.bytes);
      return h(
        'li',
        { class: `capacity-item${fits ? '' : ' is-over'}` },
        h('span', { class: 'capacity-label' }, fits ? t.ndefFits(chip.name, total, chip.bytes) : t.ndefTooLarge(chip.name, chip.bytes)),
        h(
          'span',
          { class: 'capacity-bar', 'aria-hidden': 'true' },
          h('span', { class: 'capacity-fill', style: `width: ${(ratio * 100).toFixed(1)}%` }),
        ),
      );
    }),
  );
  fill(
    target,
    h('p', { class: 'readout-note' }, t.ndefExplain),
    ...records,
    h('p', { class: 'ndef-total' }, t.ndefTotal(total)),
    capacity,
  );
}

function recordView(record: NdefRecordLayout, title: string, index: number, app: AppContext): HTMLElement {
  const { t } = app;
  const lengthBytes = record.bytes.length - 2 - record.type.length - record.payload.length;
  const parts: Array<{ label: string; bytes: Uint8Array; kind: string }> = [
    { label: t.ndefHeader, bytes: record.bytes.subarray(0, 1), kind: 'header' },
    { label: t.ndefTypeLength, bytes: record.bytes.subarray(1, 2), kind: 'length' },
    { label: t.ndefPayloadLength, bytes: record.bytes.subarray(2, 2 + lengthBytes), kind: 'length' },
    { label: t.ndefType, bytes: record.type, kind: 'type' },
    { label: t.ndefPayload, bytes: record.payload, kind: 'payload' },
  ];
  const decoder = new TextDecoder();
  return h(
    'div',
    { class: 'ndef-record' },
    h('p', { class: 'ndef-record-title' }, h('span', { class: 'ndef-index' }, String(index)), title),
    h(
      'div',
      { class: 'ndef-bytes' },
      ...parts.map((part) =>
        h(
          'span',
          { class: `ndef-part is-${part.kind}`, title: part.label },
          h('span', { class: 'ndef-hex' }, toHex(part.bytes)),
          h('span', { class: 'ndef-part-label' }, part.label),
        ),
      ),
    ),
    h(
      'dl',
      { class: 'ndef-decoded' },
      h('dt', {}, t.ndefType),
      h('dd', {}, decoder.decode(record.type)),
      h('dt', {}, t.ndefPayload),
      h('dd', {}, decoder.decode(record.payload)),
    ),
  );
}
