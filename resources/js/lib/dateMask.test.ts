import { describe, expect, it } from 'vite-plus/test';

import { maskDate } from './dateMask';

describe('maskDate', () => {
  it('keeps at most eight digits and adds slashes after the day and month', () => {
    expect(maskDate('1').text).toBe('1');
    expect(maskDate('161').text).toBe('16/1');
    expect(maskDate('16a10-2026999').text).toBe('16/10/2026');
  });

  it('keeps the caret after the same digit when editing mid-text', () => {
    // Typing 9 after "16/1" in "16/10/2026" leaves the caret after "9".
    expect(maskDate('16/1910/2026', 5)).toEqual({
      text: '16/19/1020',
      caret: 5,
    });
  });

  it('adds the slash once a day or month is complete, unless deleting', () => {
    expect(maskDate('16', 2, true)).toEqual({ text: '16/', caret: 3 });
    expect(maskDate('16/10', 5, true)).toEqual({ text: '16/10/', caret: 6 });
    expect(maskDate('16//', 4, true).text).toBe('16/');
    // Backspace on "16/" leaves "16", which must not get its slash back.
    expect(maskDate('16', 2, false).text).toBe('16');
  });

  it('passes a pasted ISO date through for the date picker to read', () => {
    expect(maskDate('2026-10-16').text).toBe('2026-10-16');
  });
});
