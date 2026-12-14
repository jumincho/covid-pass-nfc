import type { DemoState } from '../demo/state';
import type { Lang, Strings } from '../i18n';
import { h, uid } from './dom';

/** What every part of the page needs: the shared state, the strings and a way to redraw. */
export interface AppContext {
  readonly state: DemoState;
  readonly t: Strings;
  readonly lang: Lang;
  /** Redraws everything that depends on the state, without touching the inputs. */
  changed(): void;
  goToStep(index: number): void;
}

export interface Part {
  readonly element: HTMLElement;
  refresh(): void;
}

/** A labelled text field with a line under it for a hint or an error. */
export function field(options: {
  label: string;
  value: string;
  hint?: string;
  inputMode?: 'numeric' | 'tel' | 'text';
  autocomplete?: string;
  maxLength?: number;
  onInput: (input: HTMLInputElement) => void;
}): { wrapper: HTMLElement; input: HTMLInputElement; message: HTMLElement } {
  const id = uid('field');
  const messageId = `${id}-message`;
  const input = h('input', {
    id,
    class: 'field-input',
    type: 'text',
    value: options.value,
    inputmode: options.inputMode ?? 'text',
    autocomplete: options.autocomplete ?? 'off',
    spellcheck: 'false',
    maxlength: options.maxLength,
    'aria-describedby': messageId,
  });
  input.addEventListener('input', () => options.onInput(input));
  const message = h('p', { id: messageId, class: 'field-message' }, options.hint ?? '');
  const wrapper = h('div', { class: 'field' }, h('label', { class: 'field-label', for: id }, options.label), input, message);
  return { wrapper, input, message };
}

/** Shows [text] under a field, marked as an error or as a plain hint. */
export function setMessage(message: HTMLElement, input: HTMLInputElement, text: string, error: boolean): void {
  message.textContent = text;
  message.classList.toggle('is-error', error);
  input.setAttribute('aria-invalid', error ? 'true' : 'false');
}
