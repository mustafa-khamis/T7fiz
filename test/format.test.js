import { describe, expect, it } from 'vitest';
import { createFormatters } from '../src/i18n/format.js';

describe('date formatting', () => {
  const f = createFormatters('en');
  const at = '2026-12-06T15:00:00Z';
  it('accepts individual parts (weekday and time) without the default styles', () => {
    expect(f.dateTime(at, { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })).toBe('Sunday 3:00 PM');
  });
  it('lets a default style be turned off (time only)', () => {
    expect(f.dateTime(at, { dateStyle: undefined, timeZone: 'UTC' })).toBe('3:00 PM');
  });
  it('uses medium date and short time by default', () => {
    expect(f.dateTime(at, { timeZone: 'UTC' })).toBe('Dec 6, 2026, 3:00 PM');
  });
});
