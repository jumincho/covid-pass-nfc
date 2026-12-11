import { LocalDate } from '../core/date';
import { maskName, maskPhone } from '../core/masking';
import { advance, cutoffOf, dateOf, logOf, timeOf, venueOf } from '../demo/state';
import { fill, h, uid } from './dom';
import type { AppContext, Part } from './context';

/** The PIN the app's debug build uses. It is a demonstration gate, not access control. */
const DEMO_PIN = '0000';

/** Step 4: an inspector opens the venue's visitor log. */
export function inspectorStep(app: AppContext): Part {
  const { state, t } = app;

  const codeId = uid('code');
  const code = h('input', {
    id: codeId,
    class: 'field-input field-code',
    type: 'password',
    inputmode: 'numeric',
    autocomplete: 'off',
    maxlength: 8,
    'aria-describedby': `${codeId}-message`,
  });
  const codeMessage = h('p', { id: `${codeId}-message`, class: 'field-message' }, t.gateHint);
  const unlock = h('button', { class: 'pixel-button is-primary', type: 'submit' }, t.gateUnlock);
  const gate = h(
    'form',
    { class: 'gate' },
    h('p', {}, t.gateIntro),
    h('div', { class: 'field' }, h('label', { class: 'field-label', for: codeId }, t.gateCode), h('div', { class: 'gate-row' }, code, unlock), codeMessage),
    h('p', { class: 'note' }, t.gateNote),
  );
  gate.addEventListener('submit', (event) => {
    event.preventDefault();
    if (code.value.trim() === DEMO_PIN) {
      state.inspectorUnlocked = true;
      state.inspectorDate = state.today;
      app.changed();
      dateInput.focus();
    } else {
      codeMessage.textContent = t.gateError;
      codeMessage.classList.add('is-error');
      code.setAttribute('aria-invalid', 'true');
    }
  });

  const dateId = uid('log-date');
  const dateInput = h('input', { id: dateId, class: 'field-input field-date', type: 'date' });
  dateInput.addEventListener('change', () => {
    try {
      state.inspectorDate = LocalDate.parse(dateInput.value);
      app.changed();
    } catch {
      dateInput.value = state.inspectorDate.toString();
    }
  });
  const retention = h('div', { class: 'retention' });
  let purgedNow = 0;
  const skip = h('button', { class: 'pixel-button is-small', type: 'button' }, t.advanceWeek);
  skip.addEventListener('click', () => {
    const before = state.purged;
    advance(state, 7 * 24 * 60);
    state.inspectorDate = state.today;
    purgedNow = state.purged - before;
    app.changed();
  });

  const query = h(
    'div',
    { class: 'query' },
    h('div', { class: 'field' }, h('label', { class: 'field-label', for: dateId }, t.logDate), dateInput),
    retention,
    skip,
  );

  const ledger = h('div', { class: 'ledger-wrap' });
  const inputs = h('div', { class: 'step-inputs' });
  const element = h('div', { class: 'step-grid' }, inputs, h('div', { class: 'step-outputs' }, ledger));

  function refresh(): void {
    fill(inputs, state.inspectorUnlocked ? query : gate);
    if (dateInput.value !== state.inspectorDate.toString()) dateInput.value = state.inspectorDate.toString();

    const cutoff = cutoffOf(state);
    const cutoffText = `${t.formatShortDate(dateOf(cutoff))} ${timeOf(cutoff)}`;
    const oldest = state.checkIns.reduce<number | null>((min, record) => (min === null || record.at < min ? record.at : min), null);
    fill(
      retention,
      h('h3', { class: 'retention-title' }, t.retentionTitle),
      h('p', {}, oldest === null ? t.retentionEmpty(cutoffText) : t.retentionBody(t.formatShortDate(dateOf(oldest)), cutoffText)),
      purgedNow > 0 ? h('p', { class: 'retention-purged', role: 'status' }, t.retentionPurged(purgedNow)) : null,
    );
    purgedNow = 0;

    renderLedger(ledger, app);
  }

  refresh();
  return { element, refresh };
}

function renderLedger(target: HTMLElement, app: AppContext): void {
  const { state, t } = app;
  const venue = venueOf(state);
  if (!state.inspectorUnlocked) {
    fill(target, h('div', { class: 'ledger is-locked', 'aria-hidden': 'true' }, ...lockedRows()));
    return;
  }
  if (!venue) {
    fill(target, h('div', { class: 'ledger' }, h('p', { class: 'empty' }, t.logNoVenue)));
    return;
  }
  const rows = logOf(state, state.inspectorDate);
  const table = h(
    'table',
    { class: 'ledger-table' },
    h(
      'caption',
      {},
      h('span', { class: 'ledger-title' }, t.logTitle(venue.name)),
      h('span', { class: 'ledger-meta' }, `${t.formatDateWithDay(state.inspectorDate)}, ${t.logCount(rows.length)}`),
    ),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t.logTime), h('th', { scope: 'col' }, t.logName), h('th', { scope: 'col' }, t.logPhone))),
    h(
      'tbody',
      {},
      ...rows.map((record) => {
        const revealed = state.revealed.has(record.id);
        const button = h(
          'button',
          { class: 'ledger-reveal', type: 'button', 'aria-expanded': String(revealed) },
          revealed ? record.name : maskName(record.name),
        );
        button.addEventListener('click', () => {
          if (state.revealed.has(record.id)) state.revealed.delete(record.id);
          else state.revealed.add(record.id);
          app.changed();
        });
        return h(
          'tr',
          { class: revealed ? 'is-revealed' : '' },
          h('td', {}, timeOf(record.at)),
          h('td', {}, button),
          h('td', {}, revealed ? record.phone.formatted : maskPhone(record.phone)),
        );
      }),
    ),
  );
  fill(
    target,
    h('div', { class: 'ledger' }, table, rows.length === 0 ? h('p', { class: 'empty' }, t.logEmpty) : h('p', { class: 'ledger-hint' }, t.logRevealHint)),
  );
}

function lockedRows(): HTMLElement[] {
  return Array.from({ length: 6 }, () => h('div', { class: 'ledger-ghost' }));
}
