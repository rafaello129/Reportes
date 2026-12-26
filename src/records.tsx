import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  BusFront,
  CalendarDays,
  Clock3,
  Warehouse,
  X,
  FileSpreadsheet,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ArrowRight,
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  ArrowDownWideNarrow,
  Search,
  SlidersHorizontal,
  Maximize2,
} from 'lucide-react'
import { Vehicle } from './vehicle'
import './records.css'
import { statuses, shortDate, norm, type RecordRow } from './data'
import { Select, priorityStatuses } from './charts'

function Status({ row }: { row: RecordRow }) {
  return (
    <span className="badge" style={{ '--color': statuses[row.status] } as CSSProperties}>
      <i />
      {row.status}
    </span>
  )
}
function age(row: RecordRow) {
  return row.days === null ? 'Sin dato' : row.days + (row.days === 1 ? ' día' : ' días')
}
export const partsStatus = priorityStatuses[1]

const partLabels = {
  with: 'Con detalle',
  review: 'Por confirmar',
  tires: 'Llantas',
  missing: 'Sin especificar',
}

function partGroup(row: RecordRow): keyof typeof partLabels {
  if (row.parts || row.purchase) return 'with'
  return row.extraParts?.kind ?? 'missing'
}

function partText(row: RecordRow) {
  const extra = row.extraParts
  if (extra?.kind === 'review') return extra.note
  if (extra?.kind === 'tires') {
    return extra.quantity + (extra.quantity === 1 ? ' llanta · ' : ' llantas · ') + extra.size
  }
  return row.parts || row.purchase || partLabels.missing
}

function PartPreview({ row }: { row: RecordRow }) {
  return (
    <span className="part-preview">
      {row.extraParts?.kind === 'review' && <b className="review-label">Por confirmar</b>}
      {partText(row)}
    </span>
  )
}

function PartsDetail({ row }: { row: RecordRow }) {
  const extra = row.extraParts
  if (extra?.kind === 'review') {
    return (
      <>
        <b className="review-label">Por confirmar</b>
        <p>{extra.note}</p>
        <small>Entrega almacén · columna M. Confirma con el taller qué piezas siguen pendientes.</small>
      </>
    )
  }
  if (extra?.kind === 'tires') {
    return (
      <>
        <p>
          <b>{partText(row)}</b>
        </p>
        <small>Cantidad y medida de Falla/Reparación · columna I.</small>
      </>
    )
  }
  return (
    <>
      {row.parts || !row.purchase ? <p>{partText(row)}</p> : null}
      {row.purchase && (
        <p>
          <b>Pendiente de compra</b> · {row.purchase}
        </p>
      )}
    </>
  )
}

export function DetailCard({
  row,
  reportRows,
  close,
  expand,
}: {
  row: RecordRow
  reportRows: RecordRow[]
  close: () => void
  expand?: () => void
}) {
  const otherPending = reportRows.filter(
    (r) => r.id === row.id && r.status === partsStatus && (r.sheet !== row.sheet || r.row !== row.row),
  )
  return (
    <article className="panel record-detail" aria-label={'Ficha de ' + row.id}>
      <div className="vehicle-cover">
        <div className="section-title">
          <span className="eyebrow">Detalle de unidad</span>
          <button aria-label="Cerrar detalle" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="section-title">
          <h2>{row.id}</h2>
          <Status row={row} />
        </div>
        <Vehicle type={row.type} full />
      </div>
      <div className="record-info">
        <dl className="record-facts">
          {(
            [
              [Warehouse, 'Taller', row.shop],
              [Clock3, 'Días en Excel', age(row)],
              [CalendarDays, 'Ingreso', shortDate(row.date)],
              [BusFront, 'Tipo', row.type],
            ] as const
          ).map(([Icon, k, v]) => (
            <div key={String(k)}>
              <Icon size={18} />
              <dt>{String(k)}</dt>
              <dd>{String(v || '—')}</dd>
            </div>
          ))}
        </dl>
        <div className="record-text">
          {(row.status === partsStatus || row.parts || row.purchase) && (
            <section className="part-note">
              <h3>
                {row.status === partsStatus ? 'Refacciones pendientes' : 'Refacciones anotadas en Excel'}
              </h3>
              <PartsDetail row={row} />
              {row.status !== partsStatus && <small>El estatus de este registro es «{row.status}».</small>}
            </section>
          )}
          {!!otherPending.length && (
            <details className="unit-parts">
              <summary>
                Otros registros con refacción pendiente de esta unidad ({otherPending.length})
              </summary>
              {otherPending.map((r) => (
                <section key={r.sheet + ':' + r.row}>
                  <h3>
                    {r.shop} · {shortDate(r.date)}
                  </h3>
                  <PartsDetail row={r} />
                  <small>
                    {r.sheet} · fila {r.row}
                  </small>
                </section>
              ))}
            </details>
          )}
          <h3>Falla u observaciones</h3>
          <p>{row.issue || 'Sin observaciones guardadas.'}</p>
          <h3>Marca</h3>
          <p>{row.brand || 'Sin dato'}</p>
          <h3>Estatus original</h3>
          <p>{row.raw || 'Sin estatus'}</p>
        </div>
        <div className="record-ref">
          <FileSpreadsheet size={20} />
          <div>
            <small>Referencia en Excel</small>
            <b>
              {row.sheet} · fila {row.row}
            </b>
          </div>
          {expand && (
            <button aria-label="Ampliar detalle" title="Ampliar detalle" onClick={expand}>
              <Maximize2 size={17} />
            </button>
          )}
        </div>
        <p className="record-note">Estatus y días por registro de Excel · Corte por confirmar.</p>
      </div>
    </article>
  )
}

const compactTable = window.matchMedia('(max-width: 760px)')
const wideTable = window.matchMedia('(min-width: 1011px)')

function useMedia(query: MediaQueryList) {
  const [matches, setMatches] = useState(query.matches)
  useEffect(() => {
    const resize = () => setMatches(query.matches)
    query.addEventListener('change', resize)
    return () => query.removeEventListener('change', resize)
  }, [query])
  return matches
}
const sizes = [10, 20, 50, 100]
const sizeKey = 'reportes.filasPorPagina'

export function savedPageSize() {
  try {
    const stored = Number(localStorage.getItem(sizeKey))
    if (sizes.includes(stored)) return stored
  } catch {
    // El navegador puede restringir el almacenamiento local.
  }
  return 20
}

const unitColumns = [
  ['id', 'Unidad'],
  ['shop', 'Taller'],
  ['type', 'Tipo'],
  ['date', 'Fecha de ingreso'],
  ['days', 'Días en Excel'],
  ['status', 'Estatus'],
] as const
const partColumns = [
  ['id', 'Unidad'],
  ['shop', 'Taller'],
  ['parts', 'Refacción'],
  ['date', 'Fecha de ingreso'],
  ['days', 'Días en Excel'],
] as const

const fields = [
  'Unidad',
  'Unidad exacta',
  'Taller',
  'Marca',
  'Tipo',
  'Estatus',
  'Falla',
  'Refacción',
  'Hoja de Excel',
]

function matchesSearch(row: RecordRow, field: string, query: string) {
  if (!query) return true
  const detail = row.status === partsStatus ? [partText(row), partLabels[partGroup(row)]] : []
  const values: Record<string, string[]> = {
    Unidad: [row.id],
    Taller: [row.shop],
    Marca: [row.brand],
    Tipo: [row.type],
    Estatus: [row.status, row.raw],
    Falla: [row.issue],
    Refacción: [row.parts, row.purchase, ...detail],
    'Hoja de Excel': [row.sheet],
  }
  if (field === 'Unidad exacta') return norm(row.id) === query
  const targets = field ? values[field] : Object.values(values).flat()
  return norm(targets.join(' ')).includes(query)
}

type ListState = {
  search: string
  field: string
  sort: keyof RecordRow
  asc: boolean
  page: number
  chosen?: string | null
  detailFilter?: keyof typeof partLabels
}

export function initialList(sort: keyof RecordRow = 'date'): ListState {
  return { search: '', field: '', sort, asc: false, page: 0 }
}

export function searchRows(rows: RecordRow[], list: ListState, parts: boolean) {
  const groups: Record<keyof typeof partLabels, RecordRow[]> = {
    with: [],
    review: [],
    tires: [],
    missing: [],
  }
  if (parts) {
    for (const row of rows) groups[partGroup(row)].push(row)
  }
  const filtered = parts && list.detailFilter ? groups[list.detailFilter] : rows
  const query = norm(list.search)
  const matches = filtered.filter((r) => matchesSearch(r, list.field, query))
  return { groups, filtered, matches }
}

export function Table({
  rows,
  reportRows,
  parts,
  list,
  setList,
  pageSize,
  changeSize,
  scrollPosition,
  showFilters,
  filterCount,
  types,
  unitType,
  chips,
  changeType,
  all,
  openAll,
  view,
}: {
  rows: RecordRow[]
  reportRows: RecordRow[]
  parts: boolean
  list: ListState
  setList: (next: ListState) => void
  pageSize: number
  changeSize: (size: number) => void
  scrollPosition?: RefObject<number>
  showFilters: () => void
  filterCount: number
  types: string[]
  unitType: string
  chips: ReactNode
  changeType: (v: string) => void
  all: boolean
  openAll: () => void
  view: (r: RecordRow) => void
}) {
  useLayoutEffect(() => {
    if (!scrollPosition) return
    window.scrollTo(0, scrollPosition.current)
    // Subir a las pestañas para cambiar de vista no debe borrar el punto de lectura.
    const remember = () => {
      if (window.scrollY > 0) scrollPosition.current = window.scrollY
    }
    window.addEventListener('scrollend', remember)
    return () => window.removeEventListener('scrollend', remember)
  }, [scrollPosition])
  const compact = useMedia(compactTable)
  const wide = useMedia(wideTable)
  const columns = parts ? partColumns : unitColumns
  const { search, sort, asc, page, chosen } = list
  const tableTop = useRef<HTMLDivElement>(null)
  function setPage(page: number) {
    if (page === current) return
    setList({ ...list, page, chosen: chosen === null ? null : undefined })
    tableTop.current?.focus({ preventScroll: true })
    tableTop.current?.scrollIntoView({ block: 'start' })
  }
  function resizeList(size: number) {
    changeSize(size)
    try {
      localStorage.setItem(sizeKey, String(size))
    } catch {
      // Se conserva la preferencia durante la sesión aunque no se pueda persistir.
    }
  }
  function setSearch(search: string) {
    setList({ ...list, search, page: 0 })
  }
  const { groups, filtered, matches } = searchRows(rows, list, parts)
  const sorted = matches.sort((a, b) => {
    const x = sort === 'parts' ? partText(a) : a[sort],
      y = sort === 'parts' ? partText(b) : b[sort]
    if (x === null || x === '') return y === null || y === '' ? 0 : 1
    if (y === null || y === '') return -1
    return String(x).localeCompare(String(y), 'es', { numeric: true }) * (asc ? 1 : -1)
  })
  const pages = Math.ceil(matches.length / pageSize)
  const current = Math.min(page, Math.max(0, pages - 1))
  const start = current * pageSize
  const end = Math.min(start + pageSize, matches.length)
  const visible = sorted.slice(start, end)
  const range = (matches.length ? start + 1 : 0) + ' – ' + end + ' de ' + matches.length
  function sortBy(key: keyof RecordRow) {
    setList({ ...list, sort: key, asc: key === sort ? !asc : true, page: 0 })
  }

  function select(chosen: string | null) {
    setList({ ...list, chosen })
  }
  const side = all && wide
  const currentRow =
    side && chosen !== null ? (visible.find((r) => recordKey(r) === chosen) ?? visible[0]) : undefined
  const focusRef = useRef<HTMLButtonElement>(null)
  function recordKey(row: RecordRow) {
    return row.sheet + ':' + row.row
  }
  function show(row: RecordRow) {
    if (!side) return view(row)
    select(recordKey(row))
  }
  const sortControl = (
    <div className="sort-list">
      <label>
        <ArrowDownWideNarrow size={17} />
        <span>
          {compact
            ? columns
                .find(([k]) => k === sort)?.[1]
                .replace('Fecha de ', '')
                .replace(' en Excel', '') +
              ' · ' +
              (asc ? 'asc.' : 'desc.')
            : (asc ? 'Menor a mayor' : 'Mayor a menor') +
              ' por ' +
              (sort === 'days' ? 'días' : columns.find(([k]) => k === sort)?.[1].toLowerCase())}
        </span>
        <ChevronDown size={16} />
        <select
          aria-label="Ordenar por"
          value={sort + (asc ? '-up' : '-down')}
          onChange={(e) => {
            const [key, direction] = e.target.value.split('-')
            setList({ ...list, sort: key as keyof RecordRow, asc: direction === 'up', page: 0 })
          }}
        >
          {columns.map(([key, title]) => (
            <optgroup label={title} key={key}>
              <option value={key + '-down'}>{title} · descendente</option>
              <option value={key + '-up'}>{title} · ascendente</option>
            </optgroup>
          ))}
        </select>
      </label>
    </div>
  )
  const searchField = (
    <label className="field">
      <Search size={18} />
      <input
        aria-label={
          list.field ? 'Buscar en ' + list.field : parts ? 'Buscar unidad o refacción' : 'Buscar unidad'
        }
        placeholder={
          list.field
            ? 'Buscar en ' + list.field.toLowerCase()
            : parts
              ? 'Unidad o refacción'
              : 'Buscar unidad o falla'
        }
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {search && (
        <button aria-label="Borrar búsqueda" onClick={() => setSearch('')}>
          <X size={16} />
        </button>
      )}
    </label>
  )
  const paging = Array.from({ length: pages }, (_, i) => i).filter(
    (i) => i === 0 || i === pages - 1 || Math.abs(i - current) <= 1,
  )
  return (
    <section className={'record-layout' + (currentRow ? ' with-detail' : '')}>
      <article className={'panel table' + (parts ? ' parts-table' : '')}>
        <div className="section-title">
          <h2>
            {parts ? 'Pendientes' : all ? 'Registros' : 'Últimos ingresos'}{' '}
            {!search && <small>{matches.length}</small>}
          </h2>
          <div className="tools">
            {all && sortControl}
            {!all && (
              <button className="link" onClick={openAll}>
                Ver todos <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
        <div className="table-query">
          <Select
            label="Buscar en"
            value={list.field}
            options={fields}
            empty="Todo"
            onChange={(field) => setList({ ...list, field, page: 0, chosen: undefined })}
          />
          {searchField}
          {all && (
            <Select
              label="Tipo de unidad"
              value={unitType}
              options={types}
              empty={compact ? 'Tipo' : 'Tipo de unidad'}
              onChange={changeType}
            />
          )}
          <button
            className="square list-filters"
            aria-label="Filtros de registros"
            title="Filtros de registros"
            onClick={showFilters}
          >
            <SlidersHorizontal size={17} />
            Filtros{filterCount > 0 && ' (' + filterCount + ')'}
          </button>
        </div>
        {chips}
        {parts && (
          <div className="parts-hint">
            <div role="group" aria-label="Detalle de refacción">
              {(
                [
                  [undefined, 'Todos', rows.length],
                  ['with', partLabels.with, groups.with.length],
                  ['review', partLabels.review, groups.review.length],
                  ['tires', partLabels.tires, groups.tires.length],
                  ['missing', partLabels.missing, groups.missing.length],
                ] as const
              ).map(([key, label, count]) => (
                <button
                  key={label}
                  aria-pressed={list.detailFilter === key}
                  onClick={() => setList({ ...list, detailFilter: key, page: 0, chosen: undefined })}
                >
                  {label} <b>{count}</b>
                </button>
              ))}
            </div>
            {list.detailFilter === 'review'
              ? 'Bonfil · Entrega almacén. Confirma con el taller qué piezas faltan.'
              : list.detailFilter === 'tires'
                ? 'Cantidad y medida tomadas de Falla/Reparación. Abre la ficha para ver la anotación original.'
                : 'Cada registro puede incluir varias piezas. Abre la ficha para ver el detalle y su origen.'}
          </div>
        )}
        <div role="status" className="match-count">
          {search && (
            <>
              <strong>
                {matches.length} {matches.length === 1 ? 'coincidencia' : 'coincidencias'}
              </strong>
              {' de '}
              {filtered.length} {filtered.length === 1 ? 'registro filtrado' : 'registros filtrados'}
            </>
          )}
        </div>
        <div className="page-settings" ref={tableTop} tabIndex={-1} role="group" aria-label="Paginación">
          <label>
            Filas por página
            <select value={pageSize} onChange={(e) => resizeList(Number(e.target.value))}>
              {sizes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="page-controls">
            {pages > 1 && (
              <button
                aria-label="Retroceder una página"
                disabled={!current}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft size={17} />
              </button>
            )}
            <span role="status">{matches.length ? range : '0 registros'}</span>
            {pages > 1 && (
              <button
                aria-label="Avanzar una página"
                disabled={current === pages - 1}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight size={17} />
              </button>
            )}
          </div>
        </div>
        {compact ? (
          <>
            {!all && sortControl}
            <ul className="mobile-records">
              {visible.map((r) => (
                <li key={recordKey(r)}>
                  <button
                    onClick={(event) => {
                      event.currentTarget.focus({ preventScroll: true })
                      show(r)
                    }}
                  >
                    <strong>
                      <Vehicle type={r.type} />
                      {r.id}
                    </strong>
                    <Status row={r} />
                    <span className="mobile-shop">
                      {r.type} · {r.shop}
                    </span>
                    <span className="mobile-age">{r.days === null ? 'Días sin dato' : age(r)}</span>
                    {parts && <PartPreview row={r} />}
                    <span>Ingreso · {shortDate(r.date)}</span>
                    <span className="mobile-action">
                      Ver detalle
                      <ChevronRight size={16} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {columns.map(([key, name]) => (
                    <th key={key} aria-sort={sort === key ? (asc ? 'ascending' : 'descending') : 'none'}>
                      <button onClick={() => sortBy(key)}>
                        {key === 'days' ? 'Días' : key === 'date' ? 'Ingreso' : name}
                        {sort === key ? (
                          asc ? (
                            <ArrowUp size={15} />
                          ) : (
                            <ArrowDown size={15} />
                          )
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </button>
                    </th>
                  ))}
                  <th aria-label="Detalle" />
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={recordKey(r)} data-current={currentRow === r} onClick={() => show(r)}>
                    <td>
                      <button
                        className="unit"
                        aria-pressed={side ? currentRow === r : undefined}
                        ref={currentRow === r ? focusRef : undefined}
                      >
                        <i>
                          <Vehicle type={r.type} />
                        </i>
                        <span>
                          {r.id}
                          <small>{r.shop}</small>
                        </span>
                      </button>
                    </td>
                    <td>{r.shop}</td>
                    <td>{parts ? <PartPreview row={r} /> : r.type}</td>
                    <td>{shortDate(r.date)}</td>
                    <td>
                      <b>{r.days ?? '—'}</b>
                    </td>
                    {!parts && (
                      <td>
                        <Status row={r} />
                      </td>
                    )}
                    <td>
                      <button aria-label={'Ver unidad ' + r.id}>
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!matches.length && (
          <p className="empty">
            {!filtered.length
              ? 'No hay registros en este grupo.'
              : 'Prueba con otro texto, cambia el campo de búsqueda o revisa los filtros activos.'}
          </p>
        )}
        {pages > 1 && (
          <nav className="pagination" aria-label="Páginas de registros">
            <span>{range}</span>
            <button aria-label="Página anterior" disabled={!current} onClick={() => setPage(current - 1)}>
              <ChevronLeft size={17} />
            </button>
            {paging.map((p, i) => (
              <span className="page-index" key={p}>
                {i > 0 && paging[i - 1] < p - 1 && <span>…</span>}
                <button
                  aria-label={'Página ' + (p + 1)}
                  aria-current={current === p ? 'page' : undefined}
                  onClick={() => setPage(p)}
                >
                  {p + 1}
                </button>
              </span>
            ))}
            <button
              aria-label="Página siguiente"
              disabled={current === pages - 1}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </nav>
        )}
      </article>
      {currentRow && (
        <DetailCard
          key={recordKey(currentRow)}
          row={currentRow}
          reportRows={reportRows}
          close={() => {
            focusRef.current?.focus({ preventScroll: true })
            select(null)
          }}
          expand={() => view(currentRow)}
        />
      )}
    </section>
  )
}
