/** Drawing helpers for a low-resolution canvas that is scaled up with nearest-neighbour sampling. */

export type Ctx = CanvasRenderingContext2D;

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function dot(ctx: Ctx, x: number, y: number, color: string): void {
  rect(ctx, x, y, 1, 1, color);
}

/** Draws a sprite written as rows of characters. A dot is transparent. */
export function sprite(
  ctx: Ctx,
  rows: readonly string[],
  x: number,
  y: number,
  palette: Readonly<Record<string, string>>,
): void {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = palette[row[dx]!];
      if (color) dot(ctx, x + dx, y + dy, color);
    }
  });
}

/** Outline of a circle by the midpoint algorithm. [keep] can thin it out as it fades. */
export function circle(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  color: string,
  keep: (index: number) => boolean = () => true,
): void {
  let x = r;
  let y = 0;
  let err = 1 - r;
  let index = 0;
  const plot = (px: number, py: number) => {
    if (keep(index++)) dot(ctx, cx + px, cy + py, color);
  };
  while (x >= y) {
    plot(x, y);
    plot(y, x);
    plot(-y, x);
    plot(-x, y);
    plot(-x, -y);
    plot(-y, -x);
    plot(y, -x);
    plot(x, -y);
    y++;
    if (err < 0) {
      err += 2 * y + 1;
    } else {
      x--;
      err += 2 * (y - x) + 1;
    }
  }
}

/** Filled disc, used for tree canopies. */
export function disc(ctx: Ctx, cx: number, cy: number, r: number, color: (x: number, y: number) => string | null): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r + r * 0.6) {
        const c = color(cx + x, cy + y);
        if (c) dot(ctx, cx + x, cy + y, c);
      }
    }
  }
}

/** A small deterministic random generator, so that every visit draws the same scene. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Text rendered in the pixel font and snapped to whole pixels. */
export interface PixelText {
  readonly width: number;
  readonly height: number;
  readonly mask: Uint8Array;
}

const textCache = new Map<string, PixelText>();

/**
 * Renders [text] at the pixel font's native size and keeps only pixels that are mostly
 * covered, so the glyphs stay crisp when the canvas is scaled up.
 */
export function pixelText(text: string, font = '700 12px Galmuri11'): PixelText {
  const key = `${font}|${text}`;
  const cached = textCache.get(key);
  if (cached) return cached;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = font;
  const width = Math.max(1, Math.ceil(probe.measureText(text).width));
  const height = 14;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = font;
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#000';
  ctx.fillText(text, 0, 1);
  const data = ctx.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3]! >= 120 ? 1 : 0;
  const result = { width, height, mask };
  textCache.set(key, result);
  return result;
}

export function drawText(ctx: Ctx, text: PixelText, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  for (let ty = 0; ty < text.height; ty++) {
    for (let tx = 0; tx < text.width; tx++) {
      if (text.mask[ty * text.width + tx]) ctx.fillRect(x + tx, y + ty, 1, 1);
    }
  }
}

/** Removes characters from the end until the text fits [maxWidth], adding an ellipsis. */
export function fitText(text: string, maxWidth: number, font?: string): PixelText {
  let candidate = text;
  let rendered = pixelText(candidate, font);
  while (rendered.width > maxWidth && candidate.length > 1) {
    candidate = candidate.slice(0, -1);
    rendered = pixelText(`${candidate.trimEnd()}…`, font);
  }
  return rendered;
}
