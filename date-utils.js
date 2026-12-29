export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
export const localDate = date => { const d = new Date(date); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
export const today = () => localDate(new Date())
export const dateLabel = (value, options = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('pt-BR', options).format(new Date(`${value}T12:00:00`))
export const weekStart = (value = new Date()) => { const d = new Date(value); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d }
export const weekKey = (value = new Date()) => localDate(weekStart(value))
export const dayIndex = value => (value.getDay() + 6) % 7
