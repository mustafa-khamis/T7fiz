/**
 * Locale-aware formatting. All numbers and dates shown in the UI go through
 * these functions so the user's digit preference and time zone are respected.
 *
 * numberingSystem: 'auto' (locale default — Western digits for `ar`),
 *                  'latn' (0-9), 'arab' (٠-٩).
 */
export function localeTag(locale, numberingSystem = 'auto') {
  return numberingSystem === 'auto' ? locale : `${locale}-u-nu-${numberingSystem}`;
}

const PARTS = ['weekday', 'era', 'year', 'month', 'day', 'dayPeriod', 'hour', 'minute', 'second', 'fractionalSecondDigits', 'timeZoneName'];

export function createFormatters(locale, numberingSystem = 'auto') {
  const tag = localeTag(locale, numberingSystem);
  const numberFormat = new Intl.NumberFormat(tag);
  const integerFormat = new Intl.NumberFormat(tag, { useGrouping: false, maximumFractionDigits: 0 });

  return {
    tag,
    number: (value) => numberFormat.format(value),
    // No grouping separators: years, ayah numbers, step numbers.
    integer: (value) => integerFormat.format(value),
    dateTime: (value, { timeZone, ...options } = {}) =>
      new Intl.DateTimeFormat(tag, {
        // Intl refuses styles mixed with individual parts (weekday, hour…): the defaults apply only without parts.
        // A style key given as undefined turns that default off (e.g. time only).
        ...Object.fromEntries(
          Object.entries({ ...(PARTS.some((part) => options[part] !== undefined) ? {} : { dateStyle: 'medium', timeStyle: 'short' }), ...options }).filter(([, v]) => v !== undefined),
        ),
        ...(timeZone ? { timeZone } : {}),
      }).format(value instanceof Date ? value : new Date(value)),
    date: (value, options = {}) => new Intl.DateTimeFormat(tag, { dateStyle: 'long', ...options }).format(value instanceof Date ? value : new Date(value)),
    timeZoneName: (timeZone) => {
      try {
        const parts = new Intl.DateTimeFormat(tag, { timeZone, timeZoneName: 'longGeneric' }).formatToParts(new Date());
        return parts.find((part) => part.type === 'timeZoneName')?.value ?? timeZone;
      } catch {
        return timeZone;
      }
    },
  };
}

export function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}
