import { announceCheckIn } from '../demo/feedback';
import { advance, dateOf, tap, timeOf, venueOf, visitsOf, type TapResult } from '../demo/state';
import { scanVenueTag, webNfcAvailable } from '../demo/webnfc';
import type { Strings } from '../i18n';
import { prefersReducedMotion, type Outcome, type PixelScene } from '../scene/scene';
import { fill, h, uid } from './dom';
import type { AppContext, Part } from './context';

/** Step 3: the visitor taps the tag at the café door. */
export function checkInStep(app: AppContext, scene: PixelScene, sceneFrame: HTMLElement): Part {
  const { state, t } = app;

  const venueLine = h('p', { class: 'venue-line' });
  const clock = h('p', { class: 'clock' });
  const later = h('button', { class: 'pixel-button is-small', type: 'button' }, t.plusFive);
  const nextDay = h('button', { class: 'pixel-button is-small', type: 'button' }, t.nextDay);
  later.addEventListener('click', () => {
    advance(state, 5);
    app.changed();
  });
  nextDay.addEventListener('click', () => {
    advance(state, 24 * 60);
    app.changed();
  });

  const tapButton = h('button', { class: 'pixel-button is-primary is-large', type: 'button' }, t.tap);
  tapButton.addEventListener('click', () => {
    const result = tap(state);
    if (!result) return;
    show(result);
  });

  const soundId = uid('sound');
  const sound = h('input', { id: soundId, type: 'checkbox', class: 'toggle-input' });
  sound.checked = state.sound;
  sound.addEventListener('change', () => {
    state.sound = sound.checked;
  });

  const scanStatus = h('p', { class: 'note', role: 'status' });
  const scanButton = h('button', { class: 'pixel-button', type: 'button' }, t.nfcRead);
  let scanning: AbortController | null = null;
  scanButton.addEventListener('click', async () => {
    scanning?.abort();
    scanning = new AbortController();
    scanStatus.textContent = t.nfcReadWaiting;
    try {
      const scanned = await scanVenueTag(scanning.signal);
      scanning.abort();
      scanStatus.textContent = '';
      if (scanned.type === 'problem') {
        show({ type: 'tagProblem', reason: scanned.reason });
      } else {
        const result = tap(state, scanned.tag);
        if (result) show(result);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      scanStatus.textContent = t.nfcReadFailed;
    }
  });
  if (!webNfcAvailable()) {
    scanButton.disabled = true;
    scanStatus.textContent = t.nfcReadUnsupported;
  }

  const result = h('div', { class: 'app-card result-card', role: 'status', 'aria-live': 'polite' });
  const history = h('div', { class: 'history' });

  const element = h(
    'div',
    { class: 'checkin' },
    sceneFrame,
    h(
      'div',
      { class: 'step-grid' },
      h(
        'div',
        { class: 'step-inputs' },
        venueLine,
        h('div', { class: 'clock-row' }, clock, h('div', { class: 'clock-actions' }, later, nextDay)),
        h('div', { class: 'tap-row' }, tapButton, h('label', { class: 'toggle', for: soundId }, sound, h('span', {}, t.sound))),
        h('div', { class: 'nfc-action' }, scanButton, scanStatus),
      ),
      h('div', { class: 'step-outputs' }, result, history),
    ),
  );

  function show(outcome: TapResult): void {
    state.lastResult = outcome;
    const sceneOutcome = toSceneOutcome(outcome);
    if (sceneOutcome) {
      if (prefersReducedMotion()) scene.showResult(sceneOutcome);
      else scene.play(sceneOutcome);
    }
    if (outcome.type === 'checkedIn' && state.sound) announceCheckIn(t.speech, app.lang);
    app.changed();
  }

  function refresh(): void {
    const venue = venueOf(state);
    fill(venueLine, venue ? t.venueReady(venue.name, venue.businessNumber.formatted) : t.venueMissing);
    venueLine.classList.toggle('is-missing', !venue);
    tapButton.disabled = !venue;
    tapButton.textContent = state.lastResult ? t.tapAgain : t.tap;
    if (venue) scene.setVenueName(venue.name);
    fill(
      clock,
      h('span', { class: 'clock-label' }, t.clock),
      h('span', { class: 'clock-value' }, `${t.formatDateWithDay(state.today)} ${timeOf(state.minutes * 60_000)}`),
    );
    renderResult(result, state.lastResult, app);
    renderHistory(history, app);
  }

  refresh();
  return { element, refresh };
}

function toSceneOutcome(result: TapResult): Outcome | null {
  switch (result.type) {
    case 'checkedIn':
      return 'checkedIn';
    case 'already':
      return 'already';
    case 'passRequired':
      return 'passRequired';
    case 'profileMissing':
      return 'profileMissing';
    case 'tagProblem':
      return null;
  }
}

function renderResult(target: HTMLElement, result: TapResult | null, app: AppContext): void {
  const { t } = app;
  let tone = 'waiting';
  let title = t.waitingTitle;
  let body = t.waitingBody;
  if (result) {
    switch (result.type) {
      case 'checkedIn':
        tone = 'valid';
        title = t.checkedInTitle;
        body = t.checkedInBody(result.record.venueName, timeOf(result.record.at));
        break;
      case 'already':
        tone = 'pending';
        title = t.alreadyTitle;
        body = t.alreadyBody(timeOf(result.previous.at), result.previous.venueName);
        break;
      case 'passRequired':
        tone = 'invalid';
        title = t.passRequiredTitle;
        body = passRequiredBody(result, t);
        break;
      case 'profileMissing':
        tone = 'pending';
        title = t.profileMissingTitle;
        body = t.profileMissingBody;
        break;
      case 'tagProblem':
        tone = 'invalid';
        title = t.tagProblemTitle;
        body = result.reason === 'unsupported' ? t.tagUnsupported : result.reason === 'notCvPass' ? t.tagNotCvPass : t.nfcReadFailed;
        break;
    }
  }
  target.dataset.tone = tone;
  fill(
    target,
    h('span', { class: `result-icon is-${tone}`, 'aria-hidden': 'true' }),
    h('div', { class: 'result-text' }, h('p', { class: 'result-title' }, title), h('p', { class: 'result-body' }, body)),
  );
}

function passRequiredBody(result: Extract<TapResult, { type: 'passRequired' }>, t: Strings): string {
  const status = result.status;
  if (!status) return t.passRequiredNone;
  if (status.type === 'notYetValid') return t.passRequiredPending(t.formatDate(status.validFrom));
  return t.passRequiredInvalid;
}

function renderHistory(target: HTMLElement, app: AppContext): void {
  const { t, state } = app;
  const visits = visitsOf(state).slice(0, 5);
  fill(
    target,
    h('h3', { class: 'history-title' }, t.recentVisits),
    visits.length === 0
      ? h('p', { class: 'empty' }, t.noVisits)
      : h(
          'ul',
          { class: 'history-list' },
          ...visits.map((visit) =>
            h(
              'li',
              {},
              h('span', { class: 'history-venue' }, visit.venueName),
              h('span', { class: 'history-time' }, `${t.formatShortDate(dateOf(visit.at))} ${timeOf(visit.at)}`),
            ),
          ),
        ),
  );
}
