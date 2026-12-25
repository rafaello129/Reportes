import type { Report } from '../server/report'
export type Data = Report
export type RecordRow = Data['rows'][number]
export const statuses: Record<string, string> = {
  'En reparación': '#09b99d',
  Liberada: '#537cfc',
  Rezagado: '#fb686f',
  'Refacción pendiente': '#f6a426',
  Otros: '#9269ef',
  'Sin estatus': '#94aac4',
}
export const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
// El archivo se edita en Riviera Maya. Usa el mismo día de referencia en todos los dispositivos.
export function sourceDate(timestamp: string) {
  const date = new Date(timestamp)
  const zone = 'America/Cancun'
  const day = date.toLocaleDateString('sv-SE', { timeZone: zone })
  const time = date.toLocaleTimeString('es-MX', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  return { day, label: shortDate(day) + ' · ' + time + ' h (Quintana Roo)' }
}
export const shortDate = (date: string) =>
  date
    ? date.slice(8, 10) + ' ' + months[Number(date.slice(5, 7)) - 1].toLowerCase() + ' ' + date.slice(0, 4)
    : 'Sin fecha'
export function monthPeriod(year: string, month: string, modifiedDay: string) {
  const index = months.indexOf(month)
  const prefix = year + '-' + String(index + 1).padStart(2, '0')
  const last = new Date(Date.UTC(Number(year), index + 1, 0)).getUTCDate()
  const range = '1–' + last + ' ' + month.toLowerCase() + ' ' + year
  const reference = modifiedDay.slice(0, 7)
  const partial = prefix === reference && Number(modifiedDay.slice(8, 10)) < last
  const after = prefix > reference
  return { range, partial, after }
}

export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
export const unique = (list: string[]) =>
  Array.from(new Set(list)).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
export const countUnits = (rows: RecordRow[]) => new Set(rows.map((r) => r.id)).size
export function monthly(rows: RecordRow[], year: string) {
  return months.map((month, i) => ({
    month,
    value: rows.filter((r) => r.date.startsWith(year + '-' + String(i + 1).padStart(2, '0'))).length,
  }))
}
export async function request(path: string, body?: object) {
  const file = body instanceof File ? body : null
  const response = await fetch(
    '/api/' + path,
    body
      ? {
          method: 'POST',
          headers: {
            'X-Parleys': '1',
            'Content-Type': file ? 'application/octet-stream' : 'application/json',
            ...(file ? { 'X-File-Modified': String(file.lastModified) } : {}),
          },
          body: file || JSON.stringify(body),
        }
      : {},
  )
  if (!response.ok) throw response.status
  return response.json()
}
