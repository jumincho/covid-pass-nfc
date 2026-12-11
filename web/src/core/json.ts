/**
 * A strict JSON reader that keeps the text of every number. `JSON.parse` turns `1.0` into
 * `1` and loses digits of large numbers, but the venue tag format rejects both, as
 * kotlinx.serialization does in the app, so the demo needs to see the original text.
 */

export type JsonValue =
  | { readonly kind: 'object'; readonly entries: ReadonlyMap<string, JsonValue> }
  | { readonly kind: 'array'; readonly items: readonly JsonValue[] }
  | { readonly kind: 'string'; readonly value: string }
  | { readonly kind: 'number'; readonly text: string }
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: 'null' };

export class JsonSyntaxError extends Error {}

/** Parses [text] as a single JSON value surrounded by optional whitespace. */
export function parseJson(text: string): JsonValue {
  const reader = new Reader(text);
  reader.skipWhitespace();
  const value = reader.value();
  reader.skipWhitespace();
  if (!reader.atEnd()) reader.fail('Unexpected text after the value');
  return value;
}

/** The value of a JSON number written as an integer that fits in 32 bits, or `null`. */
export function intOrNull(number: { readonly text: string }): number | null {
  if (!/^-?[0-9]+$/.test(number.text)) return null;
  const value = Number(number.text);
  return value >= -2_147_483_648 && value <= 2_147_483_647 ? value : null;
}

class Reader {
  private index = 0;

  constructor(private readonly text: string) {}

  atEnd(): boolean {
    return this.index >= this.text.length;
  }

  fail(message: string): never {
    throw new JsonSyntaxError(`${message} at ${this.index}`);
  }

  skipWhitespace(): void {
    while (!this.atEnd() && ' \t\n\r'.includes(this.text[this.index]!)) this.index++;
  }

  value(): JsonValue {
    const char = this.text[this.index];
    switch (char) {
      case '{':
        return this.object();
      case '[':
        return this.array();
      case '"':
        return { kind: 'string', value: this.string() };
      case 't':
        this.keyword('true');
        return { kind: 'boolean', value: true };
      case 'f':
        this.keyword('false');
        return { kind: 'boolean', value: false };
      case 'n':
        this.keyword('null');
        return { kind: 'null' };
      default:
        return this.number();
    }
  }

  private object(): JsonValue {
    this.index++;
    const entries = new Map<string, JsonValue>();
    this.skipWhitespace();
    if (this.text[this.index] === '}') {
      this.index++;
      return { kind: 'object', entries };
    }
    for (;;) {
      this.skipWhitespace();
      if (this.text[this.index] !== '"') this.fail('Expected a key');
      const key = this.string();
      this.skipWhitespace();
      if (this.text[this.index] !== ':') this.fail('Expected a colon');
      this.index++;
      this.skipWhitespace();
      entries.set(key, this.value());
      this.skipWhitespace();
      const next = this.text[this.index++];
      if (next === '}') return { kind: 'object', entries };
      if (next !== ',') this.fail('Expected a comma or a closing brace');
    }
  }

  private array(): JsonValue {
    this.index++;
    const items: JsonValue[] = [];
    this.skipWhitespace();
    if (this.text[this.index] === ']') {
      this.index++;
      return { kind: 'array', items };
    }
    for (;;) {
      this.skipWhitespace();
      items.push(this.value());
      this.skipWhitespace();
      const next = this.text[this.index++];
      if (next === ']') return { kind: 'array', items };
      if (next !== ',') this.fail('Expected a comma or a closing bracket');
    }
  }

  private string(): string {
    this.index++;
    let out = '';
    for (;;) {
      if (this.atEnd()) this.fail('Unterminated string');
      const char = this.text[this.index++]!;
      if (char === '"') return out;
      if (char === '\\') {
        const escape = this.text[this.index++];
        switch (escape) {
          case '"':
          case '\\':
          case '/':
            out += escape;
            break;
          case 'b':
            out += '\b';
            break;
          case 'f':
            out += '\f';
            break;
          case 'n':
            out += '\n';
            break;
          case 'r':
            out += '\r';
            break;
          case 't':
            out += '\t';
            break;
          case 'u': {
            const hex = this.text.slice(this.index, this.index + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.fail('Bad unicode escape');
            out += String.fromCharCode(parseInt(hex, 16));
            this.index += 4;
            break;
          }
          default:
            this.fail('Bad escape');
        }
      } else if (char.charCodeAt(0) < 0x20) {
        this.fail('Control character in string');
      } else {
        out += char;
      }
    }
  }

  private keyword(word: string): void {
    if (this.text.startsWith(word, this.index)) {
      this.index += word.length;
    } else {
      this.fail('Unexpected token');
    }
  }

  private number(): JsonValue {
    const match = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(this.text.slice(this.index));
    if (!match) this.fail('Unexpected token');
    this.index += match[0].length;
    return { kind: 'number', text: match[0] };
  }
}
