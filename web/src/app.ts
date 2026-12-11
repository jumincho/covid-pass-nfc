import vectorCounts from 'virtual:vector-counts';
import { initialState, venueOf, type DemoState } from './demo/state';
import { initialLang, saveLang, STRINGS, type Lang, type Strings } from './i18n';
import { PixelScene, prefersReducedMotion, SCENE_WIDTH } from './scene/scene';
import { checkInStep } from './ui/checkin';
import type { AppContext, Part } from './ui/context';
import { fill, h } from './ui/dom';
import { inspectorStep } from './ui/inspector';
import { ownerStep } from './ui/owner';
import { visitorStep } from './ui/visitor';

const REPOSITORY = 'https://github.com/jumincho/covid-pass-nfc';

const screenshots = import.meta.glob<string>('../../docs/screenshots/*.png', {
  eager: true,
  import: 'default',
  query: '?url',
});
const SCREEN_ORDER = ['home', 'pass', 'check-in', 'owner-dashboard', 'inspector', 'pass-dark'];

/** The whole page. State outlives a change of language, and so do the two scenes. */
export class App {
  private lang: Lang = initialLang();
  private readonly state: DemoState = initialState();
  private step = 0;
  private parts: Part[] = [];
  private readonly heroCanvas = h('canvas', { class: 'scene-canvas', role: 'img' });
  private readonly simCanvas = h('canvas', { class: 'scene-canvas', 'aria-hidden': 'true' });
  private readonly heroFrame = h('div', { class: 'stage-frame' }, this.heroCanvas);
  private readonly simFrame = h('div', { class: 'stage-frame is-compact' }, this.simCanvas);
  private heroScene!: PixelScene;
  private simScene!: PixelScene;
  private heroPlayed = false;

  constructor(private readonly root: HTMLElement) {}

  start(): void {
    const t = STRINGS[this.lang];
    const venueName = venueOf(this.state)?.name ?? '카페 전주';
    this.heroScene = new PixelScene(this.heroCanvas, {
      venueName: '카페 전주',
      bubbleText: (outcome) => STRINGS[this.lang].bubble[outcome],
      startX: -16,
    });
    this.simScene = new PixelScene(this.simCanvas, {
      venueName,
      bubbleText: (outcome) => STRINGS[this.lang].bubble[outcome],
      startX: 150,
    });
    void t;
    this.render();
    this.playHeroWhenVisible();
  }

  private get t(): Strings {
    return STRINGS[this.lang];
  }

  private context(): AppContext {
    return {
      state: this.state,
      t: this.t,
      lang: this.lang,
      changed: () => this.parts.forEach((part) => part.refresh()),
      goToStep: (index) => this.selectStep(index, true),
    };
  }

  private setLang(lang: Lang): void {
    this.lang = lang;
    saveLang(lang);
    this.render();
    this.heroScene.setBubbleText((outcome) => STRINGS[this.lang].bubble[outcome]);
    this.simScene.setBubbleText((outcome) => STRINGS[this.lang].bubble[outcome]);
    this.root.querySelector<HTMLButtonElement>('.lang-switch')?.focus();
  }

  private render(): void {
    const t = this.t;
    document.documentElement.lang = this.lang;
    document.title = t.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.pageDescription);
    this.heroCanvas.setAttribute('aria-label', t.sceneAlt);

    const context = this.context();
    this.parts = [ownerStep(context), visitorStep(context), checkInStep(context, this.simScene, this.simFrame), inspectorStep(context)];

    fill(
      this.root,
      h('a', { class: 'skip-link', href: '#try' }, t.skip),
      this.header(),
      h('main', { id: 'main' }, this.hero(), this.simulator(), this.rules(), this.screens()),
      this.footer(),
    );
    this.selectStep(this.step, false);
  }

  private header(): HTMLElement {
    const t = this.t;
    const other: Lang = this.lang === 'ko' ? 'en' : 'ko';
    const langButton = h(
      'button',
      { class: 'lang-switch', type: 'button', lang: other, 'aria-label': t.langSwitchLabel },
      t.langSwitch,
    );
    langButton.addEventListener('click', () => this.setLang(other));
    return h(
      'header',
      { class: 'top' },
      h('a', { class: 'brand', href: '#main' }, brandMark(), h('span', { class: 'brand-name' }, 'CV-PASS')),
      h('nav', { class: 'top-actions', 'aria-label': 'CV-PASS' }, langButton, h('a', { class: 'top-link', href: REPOSITORY }, t.github)),
    );
  }

  private hero(): HTMLElement {
    const t = this.t;
    const replay = h('button', { class: 'text-button', type: 'button' }, t.sceneReplay);
    replay.addEventListener('click', () => this.playHero());
    return h(
      'section',
      { class: 'hero', 'aria-labelledby': 'hero-title' },
      h(
        'div',
        { class: 'hero-copy' },
        h('h1', { class: 'display', id: 'hero-title' }, ...t.heroTitle.map((line) => h('span', { class: 'display-line' }, line))),
        h('p', { class: 'lede' }, t.heroLede),
        h('p', { class: 'award' }, medal(), t.heroAward),
        h(
          'div',
          { class: 'actions' },
          h('a', { class: 'pixel-button is-primary is-large', href: '#try' }, t.heroTry),
          h('a', { class: 'pixel-button is-large', href: REPOSITORY }, t.heroCode),
        ),
      ),
      h('figure', { class: 'stage' }, this.heroFrame, h('figcaption', { class: 'stage-caption' }, h('span', {}, t.sceneCaption), replay)),
    );
  }

  private simulator(): HTMLElement {
    const t = this.t;
    const tabs = t.steps.map((name, index) => {
      const button = h(
        'button',
        {
          class: 'step-tab',
          type: 'button',
          role: 'tab',
          id: `step-tab-${index}`,
          'aria-controls': `step-panel-${index}`,
        },
        h('span', { class: 'step-number', 'aria-hidden': 'true' }, String(index + 1)),
        h('span', { class: 'step-text' }, h('span', { class: 'step-role' }, t.stepRoles[index] ?? ''), h('span', { class: 'step-name' }, name)),
      );
      button.addEventListener('click', () => this.selectStep(index, false));
      button.addEventListener('keydown', (event) => {
        const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (delta === 0) return;
        event.preventDefault();
        this.selectStep((this.step + delta + t.steps.length) % t.steps.length, false);
        this.root.querySelector<HTMLButtonElement>(`#step-tab-${this.step}`)?.focus();
      });
      return h('li', { role: 'presentation' }, button);
    });
    const panels = this.parts.map((part, index) => {
      const next =
        index < this.parts.length - 1
          ? h('button', { class: 'text-button next-step', type: 'button' }, `${t.next}: ${t.steps[index + 1] ?? ''}`)
          : null;
      next?.addEventListener('click', () => this.selectStep(index + 1, true));
      return h(
        'div',
        { class: 'step-panel', role: 'tabpanel', id: `step-panel-${index}`, 'aria-labelledby': `step-tab-${index}`, hidden: true },
        part.element,
        next,
      );
    });
    return h(
      'section',
      { class: 'sim', id: 'try', 'aria-labelledby': 'try-title' },
      h('div', { class: 'section-head' }, h('h2', { class: 'section-title', id: 'try-title' }, t.simTitle), h('p', { class: 'section-lede' }, t.simLede)),
      h('ol', { class: 'stepper', role: 'tablist', 'aria-label': t.simTitle }, ...tabs),
      ...panels,
    );
  }

  private selectStep(index: number, scroll: boolean): void {
    this.step = index;
    this.root.querySelectorAll<HTMLButtonElement>('.step-tab').forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    this.root.querySelectorAll<HTMLElement>('.step-panel').forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    this.parts[index]?.refresh();
    if (scroll) this.root.querySelector('#try')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  private rules(): HTMLElement {
    const t = this.t;
    const files = Object.entries(vectorCounts).map(([name, count]) => ({ name, count }));
    const total = files.reduce((sum, file) => sum + file.count, 0);
    return h(
      'section',
      { class: 'rules', 'aria-labelledby': 'rules-title' },
      h('div', { class: 'section-head' }, h('h2', { class: 'section-title', id: 'rules-title' }, t.rulesTitle), h('p', { class: 'section-lede' }, t.rulesLede)),
      h(
        'ul',
        { class: 'vector-list' },
        ...files.map((file) =>
          h(
            'li',
            { class: 'vector-item' },
            h('a', { class: 'vector-file', href: `${REPOSITORY}/blob/main/spec/vectors/${file.name}.json` }, `${file.name}.json`),
            h('span', { class: 'vector-what' }, t.rulesFiles[file.name] ?? ''),
            h('span', { class: 'vector-count' }, t.rulesCount(file.count)),
          ),
        ),
      ),
      h('p', { class: 'vector-total' }, h('span', { class: 'vector-pair', 'aria-hidden': 'true' }, 'Kotlin', h('span', { class: 'vector-plus' }, '+'), 'TypeScript'), t.rulesTotal(total)),
    );
  }

  private screens(): HTMLElement {
    const t = this.t;
    const byName = new Map(Object.entries(screenshots).map(([path, url]) => [path.split('/').pop()!.replace('.png', ''), url]));
    return h(
      'section',
      { class: 'screens', 'aria-labelledby': 'screens-title' },
      h('div', { class: 'section-head' }, h('h2', { class: 'section-title', id: 'screens-title' }, t.screensTitle), h('p', { class: 'section-lede' }, t.screensLede)),
      h(
        'ul',
        { class: 'screen-strip' },
        ...SCREEN_ORDER.filter((name) => byName.has(name)).map((name) =>
          h(
            'li',
            { class: 'screen' },
            h('img', { src: byName.get(name)!, alt: t.screens[name] ?? name, width: 539, height: 1199, loading: 'lazy', decoding: 'async' }),
            h('span', { class: 'screen-caption' }, t.screens[name] ?? name),
          ),
        ),
      ),
    );
  }

  private footer(): HTMLElement {
    const t = this.t;
    return h(
      'footer',
      { class: 'bottom' },
      h('div', { class: 'bottom-brand' }, brandMark(), h('span', {}, 'CV-PASS')),
      h('p', {}, t.heroAward),
      h('p', {}, t.footerTeam),
      h('p', {}, t.footerPrivacy),
      h('p', {}, t.footerLicense, ' ', h('a', { href: REPOSITORY }, 'github.com/jumincho/covid-pass-nfc')),
      h(
        'p',
        {},
        ...t.footerFonts(
          h('a', { href: './licenses/galmuri-ofl.md' }, 'Galmuri'),
          h('a', { href: './licenses/pretendard-ofl.txt' }, 'Pretendard'),
        ),
      ),
    );
  }

  private playHero(): void {
    if (prefersReducedMotion()) this.heroScene.showResult('checkedIn', { leaves: true });
    else this.heroScene.play('checkedIn', { fromX: -16, leaves: true });
  }

  /** The opening plays once, when the café first comes into view. */
  private playHeroWhenVisible(): void {
    if (prefersReducedMotion()) {
      this.heroScene.showResult('checkedIn', { leaves: true });
      this.heroPlayed = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!this.heroPlayed && entries.some((entry) => entry.isIntersecting)) {
          this.heroPlayed = true;
          observer.disconnect();
          window.setTimeout(() => this.playHero(), 350);
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(this.heroFrame);
  }
}

/** The CV-PASS sticker as a pixel mark. */
function brandMark(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 8 10');
  svg.setAttribute('class', 'brand-mark');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.innerHTML =
    '<rect width="8" height="10" fill="#183A9E"/><rect x="1" y="1" width="6" height="8" fill="#2B57D6"/>' +
    '<path fill="#fff" d="M2 3h1v4H2zM5 3h1v4H5zM3 4h1v1H3zM4 5h1v1H4z"/>';
  return svg;
}

function medal(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 9 11');
  svg.setAttribute('class', 'medal');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.innerHTML =
    '<path fill="#5784FF" d="M1 0h3v3H3v1H2V3H1zM5 0h3v3H7v1H6V3H5z"/>' +
    '<path fill="#9AA6BF" d="M3 4h3v1h1v1h1v3H7v1H6v1H3v-1H2V9H1V6h1V5h1z"/>' +
    '<path fill="#D9DFEC" d="M3 5h3v1h1v3H6v1H3V9H2V6h1z"/><path fill="#7C87A6" d="M4 6h1v3H4z"/>';
  return svg;
}

export { SCENE_WIDTH };
