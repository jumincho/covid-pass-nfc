import { certificateDoses, toRecord, type Evidence } from '../core/certificate';
import { LocalDate } from '../core/date';
import { maskName, maskPhone } from '../core/masking';
import { normalizePersonName } from '../core/name';
import { formatPhoneDigits, parsePhoneNumber, phoneDigitsOf } from '../core/phone';
import type { PassStatus } from '../core/policy';
import { certificateSample, SAMPLE_IDS } from '../demo/samples';
import { passStatusOf, profileOf, readingOf, setToday, type DemoState } from '../demo/state';
import type { Strings } from '../i18n';
import { fill, h, uid } from './dom';
import { field, setMessage, type AppContext, type Part } from './context';

/** Step 2: the visitor's profile and the vaccine pass read from a certificate. */
export function visitorStep(app: AppContext): Part {
  const { state, t } = app;

  const name = field({
    label: t.name,
    value: state.nameInput,
    autocomplete: 'off',
    maxLength: 40,
    onInput: (input) => {
      const previous = normalizePersonName(state.nameInput);
      state.nameInput = input.value;
      // Keep the chosen sample addressed to the visitor, as a real certificate would be.
      const current = normalizePersonName(state.nameInput);
      if (state.sample && current && current !== previous) {
        state.certificateText = certificateSample(state.sample, current);
        textarea.value = state.certificateText;
      }
      app.changed();
    },
  });
  const phone = field({
    label: t.phone,
    value: formatPhoneDigits(state.phoneDigits),
    inputMode: 'tel',
    maxLength: 13,
    onInput: (input) => {
      state.phoneDigits = phoneDigitsOf(input.value);
      input.value = formatPhoneDigits(state.phoneDigits);
      app.changed();
    },
  });
  const masked = h('p', { class: 'note' });

  const dateId = uid('today');
  const dateInput = h('input', {
    id: dateId,
    class: 'field-input field-date',
    type: 'date',
    value: state.today.toString(),
    min: '2021-02-26',
    max: '2022-12-31',
  });
  dateInput.addEventListener('change', () => {
    try {
      setToday(state, LocalDate.parse(dateInput.value));
      app.changed();
    } catch {
      dateInput.value = state.today.toString();
    }
  });

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': t.certificateSamples });
  const chipButtons = SAMPLE_IDS.map((id) => {
    const button = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, t.samples[id]);
    button.addEventListener('click', () => {
      state.sample = id;
      state.certificateText = certificateSample(id, profileOf(state)?.name ?? normalizePersonName(state.nameInput) ?? '홍길동');
      textarea.value = state.certificateText;
      app.changed();
    });
    chips.append(button);
    return { id, button };
  });

  const textId = uid('certificate');
  const textarea = h('textarea', { id: textId, class: 'field-input certificate-text', rows: 8, spellcheck: 'false' });
  textarea.value = state.certificateText;
  textarea.addEventListener('input', () => {
    state.certificateText = textarea.value;
    state.sample = null;
    app.changed();
  });

  const passCard = h('div', { class: 'app-card pass-card', role: 'status', 'aria-live': 'polite' });
  const evidence = h('div', { class: 'readout-body' });

  const element = h(
    'div',
    { class: 'step-grid' },
    h(
      'div',
      { class: 'step-inputs' },
      name.wrapper,
      phone.wrapper,
      masked,
      h(
        'div',
        { class: 'field' },
        h('label', { class: 'field-label', for: dateId }, t.today),
        dateInput,
        h('p', { class: 'field-message' }, t.todayHint),
      ),
      h('fieldset', { class: 'field fieldset' }, h('legend', { class: 'field-label' }, t.certificateSamples), chips),
      h(
        'div',
        { class: 'field' },
        h('label', { class: 'field-label', for: textId }, t.certificateText),
        textarea,
        h('p', { class: 'field-message' }, t.certificateTextHint),
      ),
    ),
    h(
      'div',
      { class: 'step-outputs' },
      passCard,
      h('section', { class: 'readout', 'aria-label': t.evidenceTitle }, h('h3', { class: 'readout-title' }, t.evidenceTitle), evidence),
    ),
  );

  function refresh(): void {
    const nameOk = normalizePersonName(state.nameInput) !== null;
    setMessage(name.message, name.input, nameOk ? '' : t.nameError, !nameOk);
    const phoneNumber = parsePhoneNumber(state.phoneDigits);
    const phoneOk = phoneNumber !== null || state.phoneDigits.length < 10;
    setMessage(phone.message, phone.input, phoneOk ? '' : t.phoneError, !phoneOk);
    const profile = profileOf(state);
    masked.textContent = profile ? t.maskedPreview(maskName(profile.name), maskPhone(profile.phone)) : t.passNeedsProfile;
    if (dateInput.value !== state.today.toString()) dateInput.value = state.today.toString();
    for (const { id, button } of chipButtons) button.setAttribute('aria-pressed', String(state.sample === id));
    renderPassCard(passCard, state, t);
    renderEvidence(evidence, state, t);
  }

  refresh();
  return { element, refresh };
}

export function statusChip(status: PassStatus | null, t: Strings): HTMLElement {
  if (!status) return h('span', { class: 'status-chip is-none' }, t.passNone);
  switch (status.type) {
    case 'valid':
      return h('span', { class: 'status-chip is-valid' }, t.passValid);
    case 'notYetValid':
      return h('span', { class: 'status-chip is-pending' }, t.passPending(t.formatShortDate(status.validFrom)));
    case 'invalid':
      return h('span', { class: 'status-chip is-invalid' }, t.passInvalid);
  }
}

function renderPassCard(target: HTMLElement, state: DemoState, t: Strings): void {
  const profile = profileOf(state);
  const status = passStatusOf(state);
  const certificate = readingOf(state).certificate;
  const record = toRecord(certificate);
  const lines: HTMLElement[] = [];

  if (!profile) {
    lines.push(h('p', { class: 'pass-reason' }, t.passNeedsProfile));
  } else if (status?.type === 'invalid') {
    lines.push(h('p', { class: 'pass-reason' }, reasonText(status, profile.name, t)));
  } else if (record) {
    const doses = t.passDoses(certificateDoses(certificate));
    const booster = record.doses > record.primarySeriesDoses;
    lines.push(
      h('p', { class: 'pass-doses' }, booster ? `${doses}, ${t.passBooster}` : doses),
      h('p', { class: 'pass-date' }, t.passLastDose(t.formatDate(record.lastDoseDate))),
    );
    if (status?.type === 'notYetValid') {
      lines.push(h('p', { class: 'pass-countdown' }, t.passDaysRemaining(status.daysRemaining)));
    }
  }

  fill(
    target,
    h(
      'div',
      { class: 'pass-head' },
      h('span', { class: 'pass-icon', 'aria-hidden': 'true' }),
      h('div', {}, h('p', { class: 'pass-label' }, t.passLabel), h('p', { class: 'pass-holder' }, profile?.name ?? state.nameInput)),
      statusChip(profile ? status : null, t),
    ),
    ...lines,
    h('p', { class: 'pass-rule' }, t.passRule),
  );
  target.dataset.status = profile && status ? status.type : 'none';
}

export function reasonText(status: Extract<PassStatus, { type: 'invalid' }>, profileName: string, t: Strings): string {
  switch (status.reason) {
    case 'nameNotFound':
      return t.reasonNameNotFound(profileName);
    case 'nameMismatch':
      return t.reasonNameMismatch(status.nameOnCertificate, profileName);
    case 'noDoseFound':
      return t.reasonNoDose;
    case 'noDoseDate':
      return t.reasonNoDate;
    case 'incompleteSeries':
      return t.reasonIncomplete(status.doses, status.required);
  }
}

const EVIDENCE_ORDER: ReadonlyArray<Evidence['kind']> = [
  'name',
  'dose',
  'booster',
  'complete',
  'vaccine',
  'doseDate',
  'otherDate',
  'planned',
];

function renderEvidence(target: HTMLElement, state: DemoState, t: Strings): void {
  const reading = readingOf(state);
  const byLine = new Map<number, Evidence[]>();
  for (const item of reading.evidence) {
    const list = byLine.get(item.line) ?? [];
    list.push(item);
    byLine.set(item.line, list);
  }
  const lines = reading.lines.map((line, index) => {
    const marks = (byLine.get(index) ?? []).slice().sort((a, b) => a.start - b.start || b.end - a.end);
    const pieces: Array<HTMLElement | string> = [];
    let cursor = 0;
    for (const mark of marks) {
      if (mark.start < cursor) continue;
      if (mark.start > cursor) pieces.push(line.slice(cursor, mark.start));
      pieces.push(h('mark', { class: `evidence is-${mark.kind}`, title: t.evidence[mark.kind] }, line.slice(mark.start, mark.end)));
      cursor = mark.end;
    }
    if (cursor < line.length) pieces.push(line.slice(cursor));
    return h('li', { class: 'evidence-line' }, ...(pieces.length > 0 ? pieces : [' ']));
  });
  const used = new Set(reading.evidence.map((item) => item.kind));
  const legend = h(
    'ul',
    { class: 'evidence-legend' },
    ...EVIDENCE_ORDER.filter((kind) => used.has(kind)).map((kind) =>
      h('li', {}, h('span', { class: `evidence-swatch is-${kind}`, 'aria-hidden': 'true' }), t.evidence[kind]),
    ),
  );
  fill(target, h('ol', { class: 'evidence-text' }, ...lines), legend);
}
