/** 1 -> "1st", 2 -> "2nd", 13 -> "13th". */
export function ordinal(value: number): string {
  const tens = value % 100;
  if (tens >= 11 && tens <= 13) return `${value}th`;
  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

export function ordinalSuffix(value: number): string {
  return ordinal(value).replace(String(value), '');
}

export function minutesSince(iso: string, now: number): number {
  return Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
}

/** "4 min", "1 hr 12 min". Short, because it sits in a table row. */
export function shortDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/** "About 25 minutes", or the good news when nobody is ahead. */
export function estimateSentence(minutes: number): string {
  if (minutes <= 0) return 'We can seat you now';
  if (minutes < 60) return `About ${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourWord = hours === 1 ? 'hour' : 'hours';
  return rest === 0 ? `About ${hours} ${hourWord}` : `About ${hours} ${hourWord} ${rest} minutes`;
}

/** "6:04 pm" — lower case, because it reads quieter next to the numerals. */
export function clockTime(iso: string): string {
  return new Date(iso)
    .toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function guestUrl(token: string): string {
  return `${window.location.origin}/w/${token}`;
}
