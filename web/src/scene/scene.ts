import { circle, disc, dot, drawText, fitText, pixelText, rect, seeded, sprite, type Ctx } from './pixels';

/** What happened when the visitor tapped the tag. */
export type Outcome = 'checkedIn' | 'already' | 'passRequired' | 'profileMissing';

export const SCENE_WIDTH = 320;
export const SCENE_HEIGHT = 144;
const GROUND = 120;

/** Where the NFC sticker sits on the wall beside the door. */
const STICKER = { x: 245, y: 103, w: 6, h: 8 };
const DOOR = { x: 200, y: 82, w: 40, h: 30 };
/** The visitor stands here, so that the phone in an outstretched hand touches the sticker. */
const TAP_X = STICKER.x - 15;
const VISITOR_TOP = GROUND - 22;

const INK = '#0C1A3A';
const OUTCOME_COLORS: Record<Outcome, { glow: string; icon: string }> = {
  checkedIn: { glow: '#3CCB8A', icon: '#00875A' },
  already: { glow: '#FFC247', icon: '#A86A00' },
  passRequired: { glow: '#FF6B6B', icon: '#C62828' },
  profileMissing: { glow: '#FFC247', icon: '#A86A00' },
};

const VISITOR_PALETTE = {
  H: '#2B2233',
  S: '#F1C7A1',
  s: '#D59C77',
  E: '#1B1E2A',
  J: '#2B57D6',
  j: '#1C3C99',
  W: '#F4F7FE',
  P: '#2F3547',
  p: '#232838',
  B: '#171A22',
  M: '#12151D',
};

const HEAD_AND_BODY = [
  '.....HHHH.....',
  '....HHHHHH....',
  '...HHHHHHHH...',
  '...HHHHSSSS...',
  '...HHHSSSES...',
  '...HHSSSSSSS..',
  '....HSSSSSs...',
  '.....sSSSs....',
  '......sS......',
  '....JJJJWW....',
  '...JJJJJWWJ...',
  '...JJJJJWWJ...',
  '...JJJJJWJJ...',
  '...JJJJJJJJ...',
  '...JJJJJJJJ...',
  '....JJJJJJ....',
];

const LEGS = {
  stand: ['....PPPPPP....', '....PPpPPP....', '....PP..PP....', '....PP..PP....', '....PP..PP....', '...BBB..BBB...'],
  stride: ['....PPPPPP....', '...PPPp.PPP...', '...PP....PP...', '..PP......PP..', '..PP......PP..', '.BBB......BBB.'],
  pass: ['....PPPPPP....', '....PPPPPP....', '.....PPPP.....', '.....PPpP.....', '.....PPPP.....', '.....BBBBB....'],
} as const;

type Pose = 'stand' | 'stride' | 'pass' | 'tap';

/** Ginkgo leaves drifting down from the tree while the opening plays. */
interface Leaf {
  readonly x: number;
  readonly start: number;
  readonly fromY: number;
  readonly toY: number;
  readonly sway: number;
  readonly color: string;
}

interface Run {
  readonly start: number;
  readonly fromX: number;
  readonly outcome: Outcome;
  readonly walkMs: number;
  readonly leaves: boolean;
}

/** Milliseconds from the start of a tap to each beat of it. */
const BEAT = { raise: 220, rings: 900, linger: 900, sparkles: 1400 };
const WALK_MS_PER_PX = 26;

export interface SceneOptions {
  readonly venueName: string;
  readonly bubbleText: (outcome: Outcome) => string;
  /** Where the visitor waits before the first tap. Off-canvas means nobody is there yet. */
  readonly startX: number;
}

/**
 * The hanok café in Jeonju, drawn on a 320 by 144 canvas: a visitor walks up, holds a phone
 * to the CV-PASS sticker, and the door answers.
 */
export class PixelScene {
  private readonly ctx: Ctx;
  private backdrop: HTMLCanvasElement;
  private venueName: string;
  private bubbleText: (outcome: Outcome) => string;
  private visitorX: number;
  private run: Run | null = null;
  private settled: Outcome | null = null;
  private frame = 0;
  private landedLeaves: Leaf[] = [];
  private readonly resizeObserver: ResizeObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    options: SceneOptions,
  ) {
    canvas.width = SCENE_WIDTH;
    canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.venueName = options.venueName;
    this.bubbleText = options.bubbleText;
    this.visitorX = options.startX;
    this.backdrop = this.renderBackdrop();
    this.resizeObserver = new ResizeObserver(() => this.fit());
    if (canvas.parentElement) this.resizeObserver.observe(canvas.parentElement);
    this.draw(performance.now());
  }

  /** Shows the canvas at a whole-number scale where there is room, so every pixel stays square. */
  private fit(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const available = parent.clientWidth;
    const scale = Math.floor(available / SCENE_WIDTH);
    if (scale >= 2) {
      this.canvas.style.width = `${SCENE_WIDTH * scale}px`;
      this.canvas.style.height = `${SCENE_HEIGHT * scale}px`;
    } else {
      this.canvas.style.width = '100%';
      this.canvas.style.height = 'auto';
    }
  }

  setVenueName(name: string): void {
    if (name === this.venueName) return;
    this.venueName = name;
    this.backdrop = this.renderBackdrop();
    this.redraw();
  }

  setBubbleText(bubbleText: (outcome: Outcome) => string): void {
    this.bubbleText = bubbleText;
    this.redraw();
  }

  /** Plays a tap. The visitor walks to the door first if they are not there yet. */
  play(outcome: Outcome, options: { fromX?: number; leaves?: boolean } = {}): void {
    if (options.fromX !== undefined) this.visitorX = options.fromX;
    if (options.leaves) this.landedLeaves = [];
    const walkMs = Math.max(0, TAP_X - this.visitorX) * WALK_MS_PER_PX;
    this.run = { start: performance.now(), fromX: this.visitorX, outcome, walkMs, leaves: options.leaves ?? false };
    this.settled = null;
    cancelAnimationFrame(this.frame);
    const tick = (now: number) => {
      const done = this.draw(now);
      if (!done) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  /** Jumps to the end of a tap, for people who prefer reduced motion. */
  showResult(outcome: Outcome, options: { leaves?: boolean } = {}): void {
    cancelAnimationFrame(this.frame);
    this.visitorX = TAP_X;
    this.run = null;
    this.settled = outcome;
    this.landedLeaves = options.leaves ? this.makeLeaves().map((leaf) => leaf) : [];
    this.draw(performance.now());
  }

  /** Puts the visitor back at the start with the door closed. */
  reset(startX: number): void {
    cancelAnimationFrame(this.frame);
    this.run = null;
    this.settled = null;
    this.visitorX = startX;
    this.landedLeaves = [];
    this.draw(performance.now());
  }

  get isAtDoor(): boolean {
    return this.visitorX >= TAP_X;
  }

  private redraw(): void {
    if (!this.run) this.draw(performance.now());
  }

  /** Draws one frame. Returns true once the current run has finished. */
  private draw(now: number): boolean {
    const ctx = this.ctx;
    ctx.drawImage(this.backdrop, 0, 0);

    let pose: Pose = 'stand';
    let door = this.settled === 'checkedIn' ? 1 : 0;
    let sticker: string | null = this.settled ? OUTCOME_COLORS[this.settled].glow : null;
    let screen = this.settled ? OUTCOME_COLORS[this.settled].glow : '#8FB0FF';
    let bubble: { outcome: Outcome; grow: number } | null = this.settled ? { outcome: this.settled, grow: 1 } : null;
    let finished = true;
    const effects: Array<() => void> = [];

    const run = this.run;
    if (run) {
      const t = now - run.start;
      const tapStart = run.walkMs;
      const result = tapStart + BEAT.raise + BEAT.rings;
      const end = result + Math.max(BEAT.sparkles, BEAT.linger);
      finished = t >= end && (!run.leaves || t >= 5200);

      if (t < tapStart) {
        this.visitorX = Math.min(TAP_X, run.fromX + t / WALK_MS_PER_PX);
        const step = Math.floor(t / 120) % 4;
        pose = step === 0 ? 'stride' : step === 2 ? 'pass' : 'stand';
      } else {
        this.visitorX = TAP_X;
        pose = t < result + BEAT.linger ? 'tap' : 'stand';
      }

      if (t >= tapStart + BEAT.raise && t < result) {
        const ringTime = t - tapStart - BEAT.raise;
        effects.push(() => this.drawRings(ringTime));
      }
      if (t >= result) {
        const since = t - result;
        const colors = OUTCOME_COLORS[run.outcome];
        screen = colors.glow;
        sticker = since < 600 && Math.floor(since / 100) % 2 === 1 ? null : colors.glow;
        bubble = { outcome: run.outcome, grow: Math.min(1, since / 120) };
        if (run.outcome === 'checkedIn') {
          door = easeOut(Math.min(1, since / 450));
          if (since < BEAT.sparkles) effects.push(() => this.drawSparkles(since));
        }
      } else {
        door = 0;
        sticker = null;
        bubble = null;
      }
      if (run.leaves) effects.push(() => this.drawLeaves(t));
      if (finished) {
        this.settled = run.outcome;
        this.run = null;
        if (run.leaves) this.landedLeaves = this.makeLeaves();
      }
    }

    this.drawDoor(door);
    this.drawSticker(sticker);
    for (const leaf of this.landedLeaves) dot(ctx, leaf.x, leaf.toY, leaf.color);
    this.drawVisitor(pose, screen);
    effects.forEach((effect) => effect());
    if (bubble) this.drawBubble(bubble.outcome, bubble.grow);
    return finished;
  }

  private drawVisitor(pose: Pose, screen: string): void {
    const x = Math.round(this.visitorX);
    if (x <= -14 || x >= SCENE_WIDTH) return;
    const ctx = this.ctx;
    // A soft shadow on the paving.
    rect(ctx, x + 3, GROUND - 1, 9, 1, 'rgba(35, 45, 80, 0.25)');
    rect(ctx, x + 4, GROUND, 7, 1, 'rgba(35, 45, 80, 0.18)');
    sprite(ctx, HEAD_AND_BODY, x, VISITOR_TOP, VISITOR_PALETTE);
    const legs = pose === 'tap' ? LEGS.stand : LEGS[pose];
    sprite(ctx, legs, x, VISITOR_TOP + 16, VISITOR_PALETTE);
    const y = VISITOR_TOP;
    if (pose === 'tap') {
      rect(ctx, x + 7, y + 10, 5, 2, VISITOR_PALETTE.j);
      rect(ctx, x + 12, y + 10, 1, 2, VISITOR_PALETTE.S);
      rect(ctx, x + 13, y + 7, 1, 6, screen);
      rect(ctx, x + 14, y + 6, 1, 8, VISITOR_PALETTE.M);
    } else {
      const swing = pose === 'stride' ? 1 : pose === 'pass' ? -1 : 0;
      rect(ctx, x + 7, y + 10, 1, 3, VISITOR_PALETTE.j);
      rect(ctx, x + 7 + swing, y + 13, 1, 1, VISITOR_PALETTE.j);
      rect(ctx, x + 7 + swing, y + 14, 1, 1, VISITOR_PALETTE.S);
      // The phone, held low while walking.
      rect(ctx, x + 8 + swing, y + 13, 1, 3, VISITOR_PALETTE.M);
    }
  }

  private drawDoor(open: number): void {
    const ctx = this.ctx;
    const { x, y, w, h } = DOOR;
    // The café inside: warm light, a pendant lamp and the counter.
    rect(ctx, x, y, w, h, '#F7C873');
    rect(ctx, x + 6, y + 2, w - 12, h - 4, '#FFDC94');
    rect(ctx, x + 12, y + 5, w - 24, h - 12, '#FFE9B8');
    rect(ctx, x + 19, y, 1, 6, '#5B3A22');
    rect(ctx, x + 16, y + 6, 7, 3, '#2E3445');
    rect(ctx, x + 17, y + 9, 5, 1, '#FFF4C9');
    rect(ctx, x + 2, y + 19, w - 4, 11, '#B9783F');
    rect(ctx, x + 2, y + 19, w - 4, 2, '#D4955A');
    rect(ctx, x + 29, y + 14, 3, 5, '#E8E2D4');
    rect(ctx, x + 6, y + 15, 4, 4, '#3E8E5A');

    const shift = Math.round(open * (w / 2));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    this.drawDoorPanel(x - shift, y);
    this.drawDoorPanel(x + w / 2 + shift, y);
    ctx.restore();
    // Door frame.
    rect(ctx, x - 1, y - 1, w + 2, 1, '#5E3820');
  }

  private drawDoorPanel(px: number, py: number): void {
    const ctx = this.ctx;
    rect(ctx, px, py, 20, 30, '#7B4B2A');
    rect(ctx, px + 2, py + 2, 16, 18, '#F5F2EA');
    for (let i = 1; i < 4; i++) rect(ctx, px + 2 + i * 4, py + 2, 1, 18, '#8B5A34');
    for (let i = 1; i < 4; i++) rect(ctx, px + 2, py + 2 + i * 4 + 1, 16, 1, '#8B5A34');
    rect(ctx, px + 2, py + 22, 16, 6, '#8E5A34');
    rect(ctx, px + 3, py + 23, 14, 4, '#9C6A40');
  }

  private drawSticker(glow: string | null): void {
    const ctx = this.ctx;
    const { x, y, w, h } = STICKER;
    rect(ctx, x, y, w, h, '#183A9E');
    rect(ctx, x + 1, y + 1, w - 2, h - 2, glow ?? '#2B57D6');
    const n = ['W..W', 'WW.W', 'W.WW', 'W..W'];
    sprite(ctx, n, x + 1, y + 2, { W: glow ? INK : '#FFFFFF' });
  }

  private drawRings(t: number): void {
    const cx = STICKER.x + 3;
    const cy = STICKER.y + 4;
    for (let i = 0; i < 3; i++) {
      const local = t - i * 220;
      if (local < 0 || local > 560) continue;
      const progress = local / 560;
      const r = Math.round(4 + progress * 12);
      const color = i % 2 === 0 ? '#5784FF' : '#FFFFFF';
      const thin = progress > 0.6 ? 2 : 1;
      circle(this.ctx, cx, cy, r, color, (index) => index % thin === 0);
    }
  }

  private drawSparkles(t: number): void {
    const spots = [
      { x: 204, y: 86, d: 0 },
      { x: 236, y: 90, d: 140 },
      { x: 252, y: 98, d: 260 },
      { x: 214, y: 96, d: 380 },
      { x: 248, y: 84, d: 520 },
      { x: 226, y: 84, d: 660 },
    ];
    for (const spot of spots) {
      const local = t - spot.d;
      if (local < 0 || local > 600) continue;
      const size = local < 150 || local > 450 ? 1 : 2;
      const color = Math.floor(local / 90) % 2 === 0 ? '#FFFFFF' : '#C9F5DD';
      dot(this.ctx, spot.x, spot.y, color);
      for (let i = 1; i <= size; i++) {
        dot(this.ctx, spot.x - i, spot.y, color);
        dot(this.ctx, spot.x + i, spot.y, color);
        dot(this.ctx, spot.x, spot.y - i, color);
        dot(this.ctx, spot.x, spot.y + i, color);
      }
    }
  }

  private makeLeaves(): Leaf[] {
    const random = seeded(2021);
    const colors = ['#F5C518', '#FFD84D', '#E8A90C'];
    return Array.from({ length: 11 }, (_, i) => ({
      x: Math.round(44 + random() * 70),
      start: i * 360 + random() * 200,
      fromY: Math.round(36 + random() * 28),
      toY: Math.round(GROUND + 3 + random() * 18),
      sway: 2 + random() * 3,
      color: colors[i % colors.length]!,
    }));
  }

  private drawLeaves(t: number): void {
    for (const leaf of this.makeLeaves()) {
      const local = t - leaf.start;
      if (local < 0) continue;
      const y = Math.min(leaf.toY, leaf.fromY + local * 0.03);
      const x = leaf.x + (y < leaf.toY ? Math.sin(local / 260) * leaf.sway : 0);
      dot(this.ctx, x, y, leaf.color);
      if (y < leaf.toY) dot(this.ctx, x + 1, y, leaf.color);
    }
  }

  private drawBubble(outcome: Outcome, grow: number): void {
    const ctx = this.ctx;
    const text = pixelText(this.bubbleText(outcome));
    const width = text.width + 24;
    const height = 16;
    const anchor = Math.round(this.visitorX) + 8;
    const left = Math.max(4, Math.min(SCENE_WIDTH - 34 - width, anchor - Math.round(width / 2)));
    const top = 76;
    if (grow < 1) {
      // Two frames of a smaller bubble read as a pop.
      const inset = Math.round((1 - grow) * 6);
      rect(ctx, left + inset, top + inset, width - inset * 2, height - inset * 2, '#FFFFFF');
      return;
    }
    // Pixel rounded corners: the outline skips the corner pixel.
    rect(ctx, left + 1, top, width - 2, height, INK);
    rect(ctx, left, top + 1, width, height - 2, INK);
    rect(ctx, left + 1, top + 1, width - 2, height - 2, '#FFFFFF');
    // Tail down towards the visitor's head.
    const tailX = Math.max(left + 4, Math.min(left + width - 8, anchor - 2));
    rect(ctx, tailX, top + height - 1, 5, 1, '#FFFFFF');
    rect(ctx, tailX, top + height, 4, 1, INK);
    rect(ctx, tailX + 1, top + height, 2, 1, '#FFFFFF');
    rect(ctx, tailX + 4, top + height, 1, 1, INK);
    rect(ctx, tailX + 1, top + height + 1, 1, 1, INK);
    rect(ctx, tailX + 2, top + height + 1, 1, 1, '#FFFFFF');
    rect(ctx, tailX + 3, top + height + 1, 1, 1, INK);
    rect(ctx, tailX + 2, top + height + 2, 1, 1, INK);

    this.drawIcon(outcome, left + 6, top + 3);
    drawText(ctx, text, left + 17, top + 1, INK);
  }

  private drawIcon(outcome: Outcome, x: number, y: number): void {
    const color = OUTCOME_COLORS[outcome].icon;
    const icons: Record<Outcome, string[]> = {
      checkedIn: ['.......X', '......XX', 'X....XX.', 'XX..XX..', '.XXXX...', '..XX....'],
      already: ['..XXXX..', '.X....X.', 'X..X...X', 'X..XXX.X', '.X....X.', '..XXXX..'],
      passRequired: ['XX....XX', '.XX..XX.', '..XXXX..', '..XXXX..', '.XX..XX.', 'XX....XX'],
      profileMissing: ['..XXX...', '..XXX...', '...X....', '.XXXXX..', '.XXXXX..', '........'],
    };
    sprite(this.ctx, icons[outcome], x, y + 1, { X: color });
  }

  /** Everything that never moves, drawn once into an offscreen canvas. */
  private renderBackdrop(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = SCENE_WIDTH;
    canvas.height = SCENE_HEIGHT;
    const ctx = canvas.getContext('2d')!;
    const random = seeded(1126);

    // Sky in dithered bands.
    const sky = ['#9DB8F5', '#ADC4F7', '#BDD0F9', '#CCDBFB', '#DCE6FC', '#E7EEFD'];
    sky.forEach((color, i) => rect(ctx, 0, i * 16, SCENE_WIDTH, 16, color));
    sky.forEach((color, i) => {
      if (i === 0) return;
      for (let x = 0; x < SCENE_WIDTH; x += 2) dot(ctx, x + ((i * 16) % 2), i * 16 - 1, color);
      for (let x = 1; x < SCENE_WIDTH; x += 4) dot(ctx, x, i * 16 - 2, color);
    });
    rect(ctx, 0, 96, SCENE_WIDTH, 24, '#E7EEFD');

    // Clouds.
    const cloud = (cx: number, cy: number, w: number) => {
      rect(ctx, cx, cy + 3, w, 4, '#F7F9FF');
      rect(ctx, cx + 4, cy, w - 12, 4, '#F7F9FF');
      rect(ctx, cx + 10, cy - 2, Math.max(6, w - 26), 3, '#F7F9FF');
      rect(ctx, cx + 2, cy + 7, w - 4, 1, '#DFE8FB');
    };
    cloud(18, 16, 46);
    cloud(104, 8, 30);

    // The hills around Jeonju.
    for (let x = 0; x < SCENE_WIDTH; x++) {
      const far = Math.round(80 + Math.sin(x / 23) * 5 + Math.sin(x / 9 + 1) * 2);
      rect(ctx, x, far, 1, 40, '#B4C6F1');
      const near = Math.round(90 + Math.sin(x / 31 + 2) * 4 + Math.sin(x / 13) * 2);
      rect(ctx, x, near, 1, 40, '#A2B5E9');
    }

    // Distant hanok roofs.
    const farRoof = (x0: number, w: number, top: number) => {
      rect(ctx, x0 + 3, top + 6, w - 6, 8, '#C6D2F2');
      for (let i = 0; i < 6; i++) rect(ctx, x0 + 3 - i + 2, top + i, w - 2 * (3 - i + 2), 1, '#7F94D0');
      rect(ctx, x0, top + 4, 2, 2, '#7F94D0');
      rect(ctx, x0 + w - 2, top + 4, 2, 2, '#7F94D0');
    };
    farRoof(6, 48, 86);
    farRoof(70, 40, 90);
    farRoof(112, 30, 92);

    // Ginkgo tree, the yellow of Jeonju in November.
    rect(ctx, 76, 56, 5, 50, '#6B4A2E');
    rect(ctx, 76, 56, 1, 50, '#83603F');
    rect(ctx, 81, 70, 7, 2, '#6B4A2E');
    rect(ctx, 70, 64, 6, 2, '#6B4A2E');
    const canopy = (_x: number, y: number) => {
      const r = random();
      if (r < 0.08) return null;
      if (y < 40 && r < 0.5) return '#FFE066';
      if (r < 0.28) return '#E8A90C';
      if (r < 0.4) return '#FFD84D';
      return '#F5C518';
    };
    disc(ctx, 78, 46, 20, canopy);
    disc(ctx, 60, 58, 13, canopy);
    disc(ctx, 98, 58, 13, canopy);
    disc(ctx, 80, 30, 12, canopy);

    // Stone wall with a tiled cap.
    rect(ctx, 0, 104, 138, 16, '#CBC4B6');
    for (let row = 0; row < 3; row++) {
      const offset = row % 2 === 0 ? 0 : 6;
      for (let x = -offset; x < 138; x += 12) {
        rect(ctx, x, 104 + row * 5, 11, 4, row % 2 === 0 ? '#BDB5A5' : '#C3BCAD');
        rect(ctx, x, 104 + row * 5 + 4, 12, 1, '#A89E8C');
      }
    }
    rect(ctx, 0, 100, 138, 4, '#59606E');
    rect(ctx, 0, 100, 138, 1, '#757D8C');
    for (let x = 1; x < 138; x += 3) dot(ctx, x, 103, '#474D59');

    // Street paving.
    rect(ctx, 0, GROUND, SCENE_WIDTH, SCENE_HEIGHT - GROUND, '#CDD2DE');
    rect(ctx, 0, GROUND, SCENE_WIDTH, 1, '#A7AEBE');
    for (let row = 0; row < 4; row++) {
      const y = GROUND + 2 + row * 6;
      rect(ctx, 0, y + 5, SCENE_WIDTH, 1, '#B9BFCD');
      for (let x = row % 2 === 0 ? 0 : 7; x < SCENE_WIDTH; x += 14) rect(ctx, x, y, 1, 5, '#B9BFCD');
    }
    for (let i = 0; i < 9; i++) {
      dot(ctx, Math.round(20 + random() * 120), Math.round(GROUND + 4 + random() * 18), '#E8A90C');
    }

    this.drawBuilding(ctx);
    return canvas;
  }

  private drawBuilding(ctx: Ctx): void {
    // Stone base.
    rect(ctx, 140, 112, 178, 8, '#B4B6BE');
    rect(ctx, 140, 112, 178, 1, '#CDD0D6');
    for (let x = 146; x < 318; x += 12) rect(ctx, x, 113, 1, 7, '#9A9DA8');
    rect(ctx, 200, 116, 40, 4, '#C4C7CE');

    // Walls and windows between the pillars.
    rect(ctx, 146, 62, 166, 50, '#ECE7DB');
    this.drawWindow(ctx, 153, 70, 40, 32);
    this.drawWindow(ctx, 256, 70, 48, 32);
    rect(ctx, 150, 104, 46, 8, '#D9D2C2');
    rect(ctx, 252, 104, 56, 8, '#D9D2C2');

    // Pillars and the beam above them.
    for (const x of [146, 196, 240, 308]) {
      rect(ctx, x, 62, 4, 50, '#7B4B2A');
      rect(ctx, x, 62, 1, 50, '#94613A');
    }
    rect(ctx, 140, 60, 178, 4, '#6A3F22');
    rect(ctx, 140, 60, 178, 1, '#7F5030');

    // Rafter ends under the eaves.
    for (let x = 140; x < 318; x += 4) {
      rect(ctx, x, 57, 3, 3, '#8B5A34');
      dot(ctx, x + 1, 58, '#E6C9A0');
    }

    // Tiled roof with upturned eaves.
    const eave = (x: number) => {
      if (x < 152) return 57 - Math.round(((152 - x) / 16) ** 2 * 7);
      if (x > 306) return 57 - Math.round(((x - 306) / 14) ** 2 * 7);
      return 57;
    };
    for (let x = 134; x <= 320; x++) {
      const bottom = eave(x);
      const ridgeTop = x < 164 ? 34 + Math.round((164 - x) * 0.55) : x > 294 ? 34 + Math.round((x - 294) * 0.55) : 34;
      const top = Math.min(bottom - 2, ridgeTop);
      for (let y = top; y <= bottom; y++) {
        const band = (y - top) % 4 === 0;
        const seam = (x + (Math.floor((y - top) / 4) % 2) * 2) % 4 === 0;
        dot(ctx, x, y, band ? '#646D7E' : seam ? '#3E4553' : '#4C5464');
      }
      dot(ctx, x, bottom, x % 2 === 0 ? '#9AA2B2' : '#7E8696');
    }
    // Ridge.
    rect(ctx, 160, 28, 138, 6, '#3A404C');
    rect(ctx, 160, 28, 138, 1, '#6A7282');
    rect(ctx, 160, 32, 138, 1, '#E1E3E8');
    rect(ctx, 156, 24, 6, 6, '#3A404C');
    rect(ctx, 296, 24, 6, 6, '#3A404C');
    rect(ctx, 156, 24, 6, 1, '#6A7282');
    rect(ctx, 296, 24, 6, 1, '#6A7282');

    // Plain strip beside the door where the sticker is.
    rect(ctx, 244, 66, 8, 46, '#ECE7DB');
    rect(ctx, STICKER.x - 1, STICKER.y - 1, STICKER.w + 2, STICKER.h + 2, '#D9D2C2');

    // Lanterns.
    this.drawLantern(ctx, 160);
    this.drawLantern(ctx, 294);

    // The sign board with the venue's name.
    const text = fitText(this.venueName, 92);
    const boardWidth = Math.max(44, text.width + 14);
    const boardLeft = Math.round(220 - boardWidth / 2);
    const boardTop = 48;
    rect(ctx, boardLeft, boardTop, boardWidth, 17, '#2E1C10');
    rect(ctx, boardLeft + 1, boardTop + 1, boardWidth - 2, 15, '#4A2E1C');
    rect(ctx, boardLeft + 1, boardTop + 1, boardWidth - 2, 1, '#5E3B25');
    dot(ctx, boardLeft + 2, boardTop + 2, '#D4A017');
    dot(ctx, boardLeft + boardWidth - 3, boardTop + 2, '#D4A017');
    drawText(ctx, text, boardLeft + Math.round((boardWidth - text.width) / 2), boardTop + 1, '#FFE3A3');

    // A potted plant by the door.
    rect(ctx, 184, 104, 8, 8, '#B5653A');
    rect(ctx, 183, 104, 10, 1, '#C97A4C');
    rect(ctx, 185, 97, 2, 7, '#3E8E5A');
    rect(ctx, 188, 95, 2, 9, '#4FA36B');
    rect(ctx, 182, 99, 3, 2, '#3E8E5A');
    rect(ctx, 190, 98, 3, 2, '#4FA36B');
  }

  private drawWindow(ctx: Ctx, x: number, y: number, w: number, h: number): void {
    rect(ctx, x - 2, y - 2, w + 4, h + 4, '#7B4B2A');
    rect(ctx, x, y, w, h, '#F5F2EA');
    for (let i = 4; i < w; i += 5) rect(ctx, x + i, y, 1, h, '#8B5A34');
    for (let j = 5; j < h; j += 6) rect(ctx, x, y + j, w, 1, '#8B5A34');
  }

  private drawLantern(ctx: Ctx, x: number): void {
    rect(ctx, x + 3, 60, 1, 5, '#3A2A1C');
    rect(ctx, x + 1, 65, 6, 1, '#D4A017');
    rect(ctx, x, 66, 8, 6, '#D63A3C');
    rect(ctx, x, 72, 8, 6, '#2B57D6');
    rect(ctx, x, 66, 1, 12, 'rgba(0, 0, 0, 0.15)');
    rect(ctx, x + 2, 67, 1, 4, '#F06A6B');
    rect(ctx, x + 1, 78, 6, 1, '#D4A017');
    rect(ctx, x + 3, 79, 2, 4, '#D63A3C');
  }
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Whether the visitor's preference asks for less motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
