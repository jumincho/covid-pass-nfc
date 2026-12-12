import { describe, expect, it } from 'vitest';
import { intOrNull, JsonSyntaxError, parseJson } from '../src/core/json';

describe('strict JSON reader', () => {
  it('keeps the text of numbers', () => {
    const value = parseJson('{"v": 1.0, "w": 7}');
    expect(value).toEqual({
      kind: 'object',
      entries: new Map([
        ['v', { kind: 'number', text: '1.0' }],
        ['w', { kind: 'number', text: '7' }],
      ]),
    });
  });

  it('accepts only integers that fit in 32 bits', () => {
    expect(intOrNull({ text: '1' })).toBe(1);
    expect(intOrNull({ text: '-12' })).toBe(-12);
    expect(intOrNull({ text: '1.0' })).toBeNull();
    expect(intOrNull({ text: '1e3' })).toBeNull();
    expect(intOrNull({ text: '2147483648' })).toBeNull();
  });

  it.each(['', '{', '{"a":1,}', '[1,]', '{a:1}', '01', 'tru', '"\\x"', '{"a":1} x', "'a'"])(
    'rejects %j',
    (text) => {
      expect(() => parseJson(text)).toThrow(JsonSyntaxError);
    },
  );

  it('decodes escapes', () => {
    expect(parseJson('"a\\"b\\\\c\\u2615\\n"')).toEqual({ kind: 'string', value: 'a"b\\c☕\n' });
  });
});
