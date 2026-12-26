/**
 * The shop's calendar day is India time. `toISOString()` gives the UTC day, which
 * is still yesterday until 5:30 AM in India, so use these for dates instead.
 */
const ymd = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** The India-time day of a moment, as YYYY-MM-DD. A plain YYYY-MM-DD is returned as is. */
export const shopDay = (when: Date | string): string => {
  if (typeof when === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(when)) return when
  const d = new Date(when)
  if (isNaN(d.getTime())) return ''
  const parts = Object.fromEntries(ymd.formatToParts(d).map((p) => [p.type, p.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

/** Today in the shop, as YYYY-MM-DD. */
export const shopToday = (): string => shopDay(new Date())

/** Moves a YYYY-MM-DD date by whole days. */
export const addDays = (day: string, n: number): string => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
