import ExcelJS, { type CellValue } from 'exceljs'
import { readFile, stat } from 'node:fs/promises'
import { cloud, readPrivate, removeWorkbook, writePrivate } from './storage.js'
import { randomUUID } from 'node:crypto'
import { fromBufferPromise } from 'yauzl'
import { homedir } from 'node:os'
import { join } from 'node:path'

const file =
  process.env.REPORT_PATH || join(homedir(), 'Downloads', 'REPORTE MTTO RIVIERA MAYA 2026 (5).xlsx')
const sources: Record<string, string> = {
  'RUTA 5': 'Ruta 5',
  ALLENDE: 'Allende',
  'UNIDADES AGENCIA R5': 'Agencia R5',
  'R5 ATENCION PDC': 'R5 Atención PDC',
  PDC: 'Playa del Carmen',
  'LLANTAS CHACHALACAS Y PDC': 'Llantas Chachalacas y PDC',
  'CHACHALACAS MIGUEL': 'Chachalacas',
  'CHACHALACAS SUSPENSION': 'Chachalacas',
  'LIBERADAS SUSPENSION': 'Liberadas Suspensión',
  BONFIL: 'Bonfil',
  UNIDADES_AGENCIA: 'Unidades agencia',
  'T.EXTERNO': 'Taller externo',
}
function value(cell: CellValue): string | number | Date {
  if (cell == null) return ''
  if (typeof cell !== 'object' || cell instanceof Date) return typeof cell === 'boolean' ? '' : cell
  if ('result' in cell) return value(cell.result)
  if ('richText' in cell) return cell.richText.map((v) => v.text).join('')
  if ('text' in cell) return cell.text
  return ''
}
function key(s: string) {
  return s
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .toUpperCase()
}
function status(s: string) {
  switch (key(s)) {
    case 'EN REPARACION':
    case 'EN PROCESO DE REPARACION':
    case 'REPARACION MAYOR':
    case 'REPARACION PARTE TALLER EXTERNO':
      return 'En reparación'
    case 'REFACCION PENDIENTE':
      return 'Refacción pendiente'
    case 'LIBERADA':
    case 'LIBERDA':
      return 'Liberada'
    case 'REZAGADO':
      return 'Rezagado'
    case '':
      return 'Sin estatus'
    default:
      return 'Otros'
  }
}
function dateString(v: ReturnType<typeof value>) {
  const date = typeof v === 'number' ? new Date((v - 25569) * 86400000) : v
  if (
    !(date instanceof Date) ||
    !(date.getUTCFullYear() >= 1990 && date.getUTCFullYear() <= new Date().getFullYear() + 1)
  )
    return ''
  return date.toISOString().slice(0, 10)
}
function workshopName(shop: string, branch: string) {
  if (shop !== 'Llantas Chachalacas y PDC' && shop !== 'Liberadas Suspensión') return shop
  switch (key(branch)) {
    case 'CHACHALACAS':
      return 'Chachalacas'
    case 'PDC':
    case 'PLAYA DEL CARMEN':
      return 'Playa del Carmen'
    default:
      return shop
  }
}

function additionalParts(sheet: string, warehouse: string, issue: string) {
  if (sheet === 'BONFIL') {
    // Esta columna también contiene importes y plazos. No acredita una solicitud ni una entrega.
    const note = key(warehouse)
    if (/[A-Z]/.test(note) && !/^(?:\$|\d+\s*DIAS?\b|PENDIENTE$|SIN DATO$)/.test(note)) {
      return { kind: 'review' as const, note: warehouse }
    }
  }
  if (sheet === 'LLANTAS CHACHALACAS Y PDC') {
    const tire = key(issue).match(
      /^(\d+)\s+LLANTAS?\s+(\d{3}\s*\/\s*(?:\d{2,3}(?:\s*R\s*\d{2}(?:\.\d+)?C?)?|R\s*\d{2}C?)|\d{1,2}(?:\.\d+)?\s*R\s*\d{2}(?:\.\d+)?C?)(?=\s|$|[,;])/,
    )
    if (tire && Number(tire[1]) > 0) {
      return { kind: 'tires' as const, quantity: Number(tire[1]), size: tire[2].replace(/\s/g, '') }
    }
  }
  return null
}

function parseSheet(sheet: import('exceljs').Worksheet, shop: string) {
  const header = sheet
    .getRows(1, 10)
    ?.find(
      (row) => ['UNIDAD', 'ECO'].includes(key(row.getCell(4).text)) || key(row.getCell(5).text) === 'UNIDAD',
    )
  if (!header) throw Error('Encabezado ausente')
  const fields = new Map<string, number>()
  header.eachCell((c, i) => {
    const label = key(c.text)
    if (!fields.has(label)) fields.set(label, i)
  })
  const col = (...names: string[]) => names.map((n) => fields.get(n)).find(Boolean)
  const unit = col('UNIDAD', 'ECO'),
    date = col('FECHA', 'FECHA DE INGRESO', 'F. INGRESO'),
    state = col('ESTATUS')
  if (!unit || !date || !state) throw Error('Formato incompatible')
  const type = col('TIPO', 'CARROCERIA'),
    brand = col('MARCA'),
    days = col('DIAS EN TALLER', 'DIAS EN AGENCIA')
  const issue = col('FALLA/REPARACION', 'OBSERVACIONES')
  const branch = col('SUCURSAL')
  const sheetName = key(sheet.name)
  const warehouse = col('ENTREGA ALMACEN', 'ENTREGA DE ALMACEN')
  const parts = col('REFACCION PENDIENTE', 'REFACCION PENDIENTES', 'REFACCIONES PENDIENTES')
  const purchase = col('PENDIENTES POR COMPRA', 'PENDIENTES POR COMPRAS')
  const rows = []
  for (let i = header.number + 1; i <= sheet.rowCount; i++) {
    const row = sheet.getRow(i)
    const read = (n?: number) => (n ? value(row.getCell(n).value) : '')
    const text = (n?: number) => String(read(n)).trim().replace(/\s+/g, ' ').slice(0, 500)
    function description(column?: number) {
      const content = String(read(column)).trim().replace(/\r\n?/g, '\n')
      return /^(?:[\s*._–—-]+|0|N\/?A|NO APLICA)$/i.test(content) ? '' : content
    }
    const id = key(text(unit))
    if (!id || ['ECO', 'UNIDAD', '-'].includes(id)) continue
    const raw = text(state)
    const stateLabel = status(raw)
    const partsText = description(parts)
    const purchaseText = description(purchase)
    const issueText = text(issue)
    const kind = key(text(type))
    const age = read(days)
    rows.push({
      id,
      shop: workshopName(shop, text(branch)),
      parts: partsText,
      purchase: purchaseText,
      extraParts:
        stateLabel === 'Refacción pendiente' && !partsText && !purchaseText
          ? additionalParts(sheetName, description(warehouse), issueText)
          : null,
      sheet: sheet.name.trim(),
      row: i,
      date: dateString(read(date)),
      status: stateLabel,
      raw,
      brand: text(brand),
      issue: issueText,
      type: kind.startsWith('VERIFICAR') || !kind || kind === '-' ? 'Sin tipo' : kind,
      days: typeof age === 'number' && age >= 0 && age < 36500 ? Math.floor(age) : null,
    })
  }
  return rows
}

export const maxBytes = 5 * 1024 * 1024

// Lee el ZIP en serie antes de que ExcelJS expanda el libro completo en memoria.
async function validateArchive(bytes: Buffer) {
  if (!bytes.length || bytes.length > maxBytes || bytes.readUInt32LE(0) !== 0x04034b50) throw Error('Formato')
  const zip = await fromBufferPromise(bytes, { lazyEntries: true })
  try {
    let total = 0
    let workbook = false
    let types = false
    if (zip.entryCount > 1500) throw Error('Demasiadas entradas')
    for await (const entry of zip.eachEntry()) {
      if (entry.isEncrypted() || /vbaProject\.bin$/i.test(entry.fileName))
        throw Error('Contenido no admitido')
      if (entry.fileName === 'xl/workbook.xml') workbook = true
      if (entry.fileName === '[Content_Types].xml') types = true
      if (entry.fileName.endsWith('/')) continue
      if (total + entry.uncompressedSize > 48 * 1024 * 1024) throw Error('Libro demasiado grande')
      const stream = await zip.openReadStreamPromise(entry)
      for await (const chunk of stream) {
        total += chunk.length
        if (total > 48 * 1024 * 1024) throw Error('Libro demasiado grande')
      }
    }
    if (!workbook || !types) throw Error('Formato')
  } finally {
    zip.close()
  }
}

export async function parseReport(bytes: Buffer, modified: string) {
  await validateArchive(bytes)
  const book = new ExcelJS.Workbook()
  await book.xlsx.load(new Uint8Array(bytes).buffer)
  const sheets = book.worksheets.filter((s) => s.state === 'visible' && Object.hasOwn(sources, key(s.name)))
  const rows = sheets.flatMap((sheet) => parseSheet(sheet, sources[key(sheet.name)]))
  rows.sort((a, b) => b.date.localeCompare(a.date))
  if (!sheets.length || !rows.length) throw Error('Sin registros compatibles')
  return { rows, sheets: sheets.map((s) => s.name.trim()), modified }
}

export type Report = Awaited<ReturnType<typeof parseReport>>
type Active = { id: string; modified: string; previous?: string }

async function source(): Promise<Active | null> {
  const saved = await readPrivate('active.json')
  if (saved) {
    const active: Active = JSON.parse(saved.toString())
    if (!/^[a-f0-9-]{36}$/.test(active.id) || !Number.isFinite(Date.parse(active.modified))) {
      throw Error('Referencia inválida')
    }
    return active
  }
  if (cloud) return null
  try {
    const { size, mtime } = await stat(file)
    return { id: 'local:' + size + ':' + mtime.getTime(), modified: mtime.toISOString() }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

let cache: { id: string; result: Promise<Report> } | undefined

export async function report() {
  const active = await source()
  if (!active) return null
  if (cache?.id !== active.id) {
    const id = active.id
    const result = (async () => {
      const content = id.startsWith('local:') ? await readFile(file) : await readPrivate(id + '.xlsx')
      if (!content) throw Error('Archivo ausente')
      return parseReport(content, active.modified)
    })()
    cache = { id, result }
    result.catch(() => {
      if (cache?.id === id) cache = undefined
    })
  }
  return cache.result
}

export async function activeId() {
  return (await source())?.id ?? null
}

export async function publish(bytes: Buffer, data: Report, expected: string | null) {
  const current = await source()
  if ((current?.id ?? null) !== expected) return false
  const id = randomUUID()
  const previous = current?.id.startsWith('local:') ? undefined : current?.id
  await writePrivate(id + '.xlsx', bytes)
  // Solo se cambia la referencia una vez guardado el libro íntegro.
  await writePrivate(
    'active.json',
    Buffer.from(JSON.stringify({ id, modified: data.modified, previous })),
    true,
  )
  cache = { id, result: Promise.resolve(data) }
  if (current?.previous)
    await removeWorkbook(current.previous).catch(() => console.warn('Respaldo pendiente de depurar'))
  return true
}
