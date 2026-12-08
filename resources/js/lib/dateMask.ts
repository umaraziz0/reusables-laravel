/** The text the date fields accept, and the format their locale (`en-GB`) commits. */
export const DATE_MASK_PLACEHOLDER = 'DD/MM/YYYY';

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export interface MaskedDate {
  text: string;
  /** Where the caret belongs in `text`. */
  caret: number;
}

/**
 * Keeps the digits of `text`, at most eight, and adds a slash after the day
 * and the month: `16102` becomes `16/10/2`. A pasted ISO date passes through,
 * since the date picker reads it too. `caret` is where the caret sits in
 * `text`; the result moves it past the same number of digits.
 */
// oxlint-disable-next-line effecttsgo/missing-pipeable-signature -- A plain string helper for an input listener, not an Effect API.
export function maskDate(text: string, caret = text.length): MaskedDate {
  if (isoDate.test(text)) {
    return { text, caret };
  }

  const digits = text.replaceAll(/\D/g, '').slice(0, 8);
  const digitsBeforeCaret = text.slice(0, caret).replaceAll(/\D/g, '').length;

  let masked = '';
  let maskedCaret = 0;

  for (let index = 0; index < digits.length; index++) {
    if (index === 2 || index === 4) {
      masked += '/';
    }

    masked += digits[index];

    if (index < digitsBeforeCaret) {
      maskedCaret = masked.length;
    }
  }

  return { text: masked, caret: maskedCaret };
}

/**
 * An `input` listener, registered with `.capture` on an element around date
 * picker inputs so it rewrites the text before the date picker reads it.
 */
export function maskDateInput(event: Event): void {
  const input = event.target;

  if (
    // oxlint-disable-next-line @nkzw/no-instanceof -- Narrows a same-document DOM event target to the input being typed in.
    !(input instanceof HTMLInputElement) ||
    input.dataset.slot !== 'date-picker-input'
  ) {
    return;
  }

  const masked = maskDate(input.value, input.selectionStart ?? undefined);

  if (masked.text === input.value) {
    return;
  }

  input.value = masked.text;

  input.setSelectionRange(masked.caret, masked.caret);
}
