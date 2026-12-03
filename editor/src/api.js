import { pluginApi } from '@kris/editor'

/** Le azioni del plugin sul server (editor.actions nel manifest). */
export const api = pluginApi('prenotazioni')

export const STATUS = {
  pending: { label: 'Da approvare', tone: 'warn' },
  confirmed: { label: 'Confermata', tone: '' },
  arrived: { label: 'Arrivati', tone: 'ok' },
  noshow: { label: 'Non presentati', tone: 'muted' },
  cancelled: { label: 'Annullata', tone: 'danger' },
  rejected: { label: 'Rifiutata', tone: 'danger' },
}

export const EMAILS = { confirm: 'Conferma', received: 'Richiesta ricevuta', rejected: 'Rifiutata', cancelled: 'Annullata' }

export const WEEKDAYS = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica']
export const WEEK_SHORT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']

const pad = (n) => String(n).padStart(2, '0')
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s) => new Date(`${s}T00:00:00`)

export function addDays(s, n) {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}

export function addMonths(ym, n) {
  const d = parse(`${ym}-01`)
  d.setMonth(d.getMonth() + n)
  return ymd(d).slice(0, 7)
}

const fmt = (opts) => new Intl.DateTimeFormat('it-IT', opts)
/** «sabato 12 dicembre» */
export const dayLabel = (s) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(parse(s))
/** «sab 12 dic» */
export const shortDay = (s) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(parse(s))
/** «Dicembre 2026» */
export function monthLabel(ym) {
  const s = fmt({ month: 'long', year: 'numeric' }).format(parse(`${ym}-01`))
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** Un file da scaricare, creato nel browser (l'esportazione CSV). */
export function download(filename, text, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
