/** SQLite stores UTC as "YYYY-MM-DD HH:MM:SS". Show it in the reader's own time. */
export function formatDate(value) {
  if (!value) return '-'
  const date = new Date(`${value.replace(' ', 'T').replace(/Z$/, '')}Z`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
}
