import { useState, useEffect, useLayoutEffect, useRef, useMemo, type FormEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import {
  LayoutDashboard,
  BusFront,
  Warehouse,
  Wrench,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  FileSpreadsheet,
  Upload,
  Menu,
  CircleHelp,
  X,
  LogOut,
  UserRound,
  Eye,
  EyeOff,
  LockKeyhole,
  Search,
  SlidersHorizontal,
  RefreshCw,
  CalendarDays,
  MapPin,
  LoaderCircle,
  Moon,
  Sun,
  CircleAlert,
  Database,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import {
  type Data,
  type RecordRow,
  countUnits,
  request,
  shortDate,
  sourceDate,
  statuses,
  unique,
  months,
} from './data'
import { Stats, Trend, Distribution, WorkshopChart, priorityStatuses, bothPriorities, Select } from './charts'
import { DetailCard, Table, savedPageSize, initialList, partsStatus, searchRows } from './records'
import { Workshops } from './workshops'
import './style.css'
import './navigation.css'
import { ExcelUpload } from './upload'

function Logo() {
  return (
    <div className="logo">
      <span className="mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      DelValle
    </div>
  )
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [show, toggle] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await request('login', Object.fromEntries(new FormData(e.currentTarget)))
      onLogin()
    } catch (code) {
      setError(
        code === 401
          ? 'Usuario o contraseña incorrectos.'
          : code === 429
            ? 'Demasiados intentos. Espera un minuto.'
            : 'No se pudo conectar con el servidor.',
      )
      setBusy(false)
    }
  }
  return (
    <main className="access">
      <aside>
        <Logo />
        <div>
          <span className="eyebrow">
            <MapPin size={15} /> Riviera Maya
          </span>
          <h1>
            Reportes de
            <br />
            mantenimiento
          </h1>
        </div>
      </aside>
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <Logo />
        <h1>Iniciar sesión</h1>
        <p>Accede al panel de mantenimiento de Riviera Maya.</p>
        <label htmlFor="user">Usuario</label>
        <div className="field">
          <UserRound />
          <input
            name="user"
            id="user"
            placeholder="Tu usuario"
            autoComplete="username"
            required
            maxLength={80}
          />
        </div>
        <label htmlFor="password">Contraseña</label>
        <div className="field">
          <LockKeyhole />
          <input
            id="password"
            name="password"
            type={show ? 'text' : 'password'}
            placeholder="Tu contraseña"
            autoComplete="current-password"
            required
            maxLength={256}
          />
          <button
            type="button"
            onClick={() => toggle(!show)}
            aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? (
            <LoaderCircle className="spin" />
          ) : (
            <>
              Ingresar <ArrowRight size={18} />
            </>
          )}
        </button>
      </motion.form>
    </main>
  )
}

function Account({ logout }: { logout: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { previous, password, confirm } = Object.fromEntries(new FormData(event.currentTarget))
    if (password !== confirm) return setError('Las contraseñas nuevas no coinciden.')
    if (password === previous) return setError('Usa una contraseña distinta de la actual.')
    setBusy(true)
    try {
      await request('password', { previous, password })
      logout()
    } catch (code) {
      setError(
        code === 401
          ? 'Comprueba la contraseña actual y tu sesión.'
          : 'No se pudo cambiar la contraseña. Inténtalo de nuevo.',
      )
      setBusy(false)
    }
  }
  return (
    <form onSubmit={changePassword} className="password">
      <h4>
        <UserRound /> Administrador · admin
      </h4>
      <p>Usa al menos 12 caracteres. Al cambiar la contraseña se cerrarán todas las sesiones.</p>
      <label>
        Contraseña actual
        <input type="password" name="previous" autoComplete="current-password" maxLength={256} required />
      </label>
      <label>
        Nueva contraseña
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={256}
          required
        />
      </label>
      <label>
        Confirmar contraseña
        <input
          type="password"
          name="confirm"
          autoComplete="new-password"
          minLength={12}
          maxLength={256}
          required
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        Cambiar contraseña
      </button>
      <button type="button" className="link" disabled={busy} onClick={logout}>
        <LogOut size={16} />
        Cerrar sesión
      </button>
    </form>
  )
}

function Dialog({
  title,
  close,
  children,
  returnTo,
}: {
  title: string
  close: () => void
  children: ReactNode
  returnTo?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      className={returnTo ? 'unit-modal' : undefined}
      ref={ref}
      aria-label={title}
      onClose={close}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
    >
      <div className="modal">
        {returnTo && (
          <button className="back-to-list" onClick={() => ref.current?.close()}>
            <ArrowLeft size={19} /> Volver a {returnTo}
          </button>
        )}
        <div className="section-title">
          <h2>{title}</h2>
          <button aria-label="Cerrar" onClick={() => ref.current?.close()}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
const pages = ['Resumen', 'Unidades', 'Talleres', 'Refacciones']
const icons = [LayoutDashboard, BusFront, Warehouse, Wrench]
const defaults = { shop: '', year: '', month: '', status: '', type: '', brand: '', sheet: '', age: '' }
const ageRanges = [
  '0 a 7 días',
  '8 a 15 días',
  '16 a 30 días',
  '31 a 60 días',
  '61 días o más',
  'Sin dato de días',
]

function daysRange(days: number | null) {
  if (days === null) return ageRanges[5]
  if (days <= 7) return ageRanges[0]
  if (days <= 15) return ageRanges[1]
  if (days <= 30) return ageRanges[2]
  if (days <= 60) return ageRanges[3]
  return ageRanges[4]
}

function Dashboard({
  data,
  apply,
  refresh,
  busy,
  logout,
}: {
  data: Data
  apply: (next: Data) => void
  refresh: () => void
  busy: boolean
  logout: () => void
}) {
  const [page, setPage] = useState(0)
  const [filters, updateFilters] = useState(defaults)
  const [pageSize, setPageSize] = useState(savedPageSize)
  const [unitsList, setUnitsList] = useState(initialList())
  const [summaryList, setSummaryList] = useState(initialList())
  const unitsScroll = useRef(0)
  const [partsList, setPartsList] = useState(initialList('days'))
  const partsScroll = useRef(0)
  const parts = page === 3
  const fullList = page === 1 || parts
  const currentList = parts ? partsList : page === 1 ? unitsList : summaryList
  const scrollPosition = parts ? partsScroll : page === 1 ? unitsScroll : undefined
  const applied = parts ? { ...filters, status: '' } : filters
  const status = parts ? partsStatus : filters.status
  const [modal, setModal] = useState('')
  const [detail, setDetail] = useState<RecordRow>()
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  function toggleTheme() {
    localStorage.setItem('theme', dark ? 'light' : 'dark')
    setDark(!dark)
    setMenu(false)
  }
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark')
  const [trend, setTrend] = useState('')
  const shops = unique(data.rows.map((r) => r.shop))
  const types = unique(data.rows.map((r) => r.type))
  const brands = unique(data.rows.map((r) => r.brand || 'Sin marca'))
  const sheets = unique(data.rows.map((r) => r.sheet))
  const years = unique(data.rows.map((r) => r.date.slice(0, 4)).filter(Boolean)).reverse()
  const rows = useMemo(
    () =>
      data.rows.filter(
        (r) =>
          (!filters.shop || r.shop === filters.shop) &&
          (!filters.year || (r.date || 'Sin fecha').startsWith(filters.year)) &&
          (!filters.month || months[Number(r.date.slice(5, 7)) - 1] === filters.month) &&
          (!filters.type || r.type === filters.type) &&
          (!filters.brand || (r.brand || 'Sin marca') === filters.brand) &&
          (!filters.sheet || r.sheet === filters.sheet) &&
          (!filters.age || daysRange(r.days) === filters.age) &&
          (!status ||
            (status === bothPriorities ? priorityStatuses.includes(r.status) : r.status === status)),
      ),
    [data, filters, status],
  )
  const source = sourceDate(data.modified)
  const undated = rows.filter((r) => !r.date).length
  const units = countUnits(rows)
  const chartYears = unique(rows.map((r) => r.date.slice(0, 4)).filter(Boolean)).reverse()
  const year = chartYears.includes(trend) ? trend : chartYears[0] || ''
  function resetPages() {
    const firstPage = (list: typeof unitsList) => ({ ...list, page: 0, chosen: undefined })
    setUnitsList(firstPage)
    setSummaryList(firstPage)
    setPartsList(firstPage)
    unitsScroll.current = 0
    partsScroll.current = 0
  }
  function setFilters(next: typeof defaults, preserveSearch = false) {
    updateFilters(next)
    const priority = next.status === bothPriorities || priorityStatuses.includes(next.status)
    if (preserveSearch) {
      resetPages()
    } else {
      setUnitsList(initialList(priority ? 'days' : 'date'))
      setSummaryList(initialList())
      setPartsList(initialList('days'))
      unitsScroll.current = 0
      partsScroll.current = 0
    }
  }
  const change = (key: keyof typeof defaults) => (v: string) => {
    setFilters({ ...filters, [key]: v, ...(key === 'year' ? { month: '' } : {}) }, true)
  }
  function navigate(p: number) {
    setMenu(false)
    if (p === page) return
    if (scrollPosition && window.scrollY) scrollPosition.current = window.scrollY
    setPage(p)
    window.scrollTo({ top: 0 })
  }
  function viewRecord(r: RecordRow) {
    setDetail(r)
    open('Unidad ' + r.id)
  }
  function openMonth(y: string, m: string) {
    setFilters({ ...filters, year: y, month: m })
    navigate(1)
  }
  function choose(s: string) {
    setFilters({ ...filters, status: s })
    navigate(1)
  }
  const resultCount =
    modal === 'Filtros' && page !== 2 ? searchRows(rows, currentList, parts).matches.length : rows.length
  const active = Object.values(applied).filter(Boolean).length
  const open = (title: string) => {
    setModal(title)
    setMenu(false)
  }
  const titles = ['Resumen operativo', 'Unidades', 'Talleres', 'Refacciones pendientes']
  const chips = active > 0 && (
    <div className="chips">
      {Object.entries(applied).map(
        ([k, v]) =>
          v && (
            <button
              key={k}
              aria-label={'Quitar filtro ' + v}
              onClick={() => change(k as keyof typeof defaults)('')}
            >
              {v}
              <X size={13} />
            </button>
          ),
      )}
      <button className="link" onClick={() => setFilters(defaults, true)}>
        Limpiar filtros
      </button>
    </div>
  )
  return (
    <div className={'app ' + (dark ? 'dark' : '')}>
      <div className="workspace">
        <header className="app-header">
          <div className="top">
            <Logo />
            <nav aria-label="Principal">
              {pages.map((name, i) => {
                const Icon = icons[i]
                return (
                  <button
                    key={name}
                    aria-current={page === i ? 'page' : undefined}
                    onClick={() => navigate(i)}
                  >
                    <Icon size={18} />
                    {name}
                  </button>
                )
              })}
            </nav>
            <div className="profile-tools">
              <button
                className="quick-help"
                aria-label="Guía de lectura"
                title="Guía de lectura"
                onClick={() => open('Guía de lectura')}
              >
                <CircleHelp size={20} />
              </button>
              <div className="account">
                <button
                  title="Actualizar datos"
                  aria-label="Actualizar datos"
                  disabled={busy}
                  onClick={refresh}
                >
                  <RefreshCw size={18} className={busy ? 'spin' : ''} />
                </button>
                <button title="Cambiar tema" aria-label="Cambiar tema" onClick={toggleTheme}>
                  {dark ? <Sun size={19} /> : <Moon size={19} />}
                </button>
                <button className="profile" aria-label="Mi cuenta" onClick={() => open('Mi cuenta')}>
                  <b>AD</b>
                  <span>
                    Administrador<small>admin</small>
                  </span>
                  <ChevronDown size={15} />
                </button>
              </div>
              <div
                className="account-options"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setMenu(false)
                    menuButton.current?.focus()
                  }
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false)
                }}
              >
                <button
                  ref={menuButton}
                  aria-label="Menú"
                  aria-expanded={menu}
                  onClick={() => setMenu(!menu)}
                >
                  <span className="icon-mobile">
                    <Menu size={23} />
                  </span>
                  <span className="icon-desktop">
                    <ChevronDown size={17} />
                  </span>
                </button>
                {menu && (
                  <div className="menu-popup">
                    <button onClick={() => open('Mi cuenta')}>
                      <UserRound />
                      Mi cuenta
                    </button>
                    <button onClick={() => open('Subir Excel')}>
                      <Upload />
                      Subir Excel
                    </button>
                    <button onClick={() => open('Fuente de datos')}>
                      <Database />
                      Fuente de datos
                    </button>
                    <button onClick={() => open('Guía de lectura')}>
                      <BookOpen />
                      Guía de lectura
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        setMenu(false)
                        refresh()
                      }}
                    >
                      <RefreshCw />
                      Actualizar datos
                    </button>
                    <button onClick={toggleTheme}>{dark ? <Sun /> : <Moon />}Cambiar tema</button>
                    <button onClick={logout}>
                      <LogOut />
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        <main>
          <div className="heading">
            <div>
              <p>
                <MapPin size={16} /> Riviera Maya <i /> Mantenimiento de flota
              </p>
              <h1>{titles[page]}</h1>
            </div>
            <div className="filters">
              {!page && (
                <Select
                  label="Taller"
                  options={shops}
                  empty="Todos los talleres"
                  value={filters.shop}
                  icon={<Warehouse size={16} />}
                  onChange={change('shop')}
                />
              )}
              <Select
                label="Periodo"
                options={[...years, 'Sin fecha']}
                empty="Todos los periodos"
                value={filters.year}
                icon={<CalendarDays size={16} />}
                onChange={change('year')}
              />
              <button
                className="square"
                title="Más filtros"
                aria-label="Más filtros"
                onClick={() => open('Filtros')}
              >
                <SlidersHorizontal size={17} />
                Filtros{active > 0 && ' (' + active + ')'}
              </button>
            </div>
          </div>
          <section className="source-summary" aria-label="Contexto de los datos">
            <div>
              <button className="link" onClick={() => open('Fuente de datos')} title={source.label}>
                <FileSpreadsheet size={16} />
                Excel · {shortDate(source.day)}
                <span className="source-time">{source.label.split(' · ')[1]}</span>
              </button>
              <button className="link upload-link" onClick={() => open('Subir Excel')}>
                <Upload size={16} /> Subir Excel
              </button>
              <span>Corte por confirmar</span>
              <span className="source-days">Días guardados en Excel</span>
            </div>
            <div aria-live="polite">
              <strong>
                {rows.length} {rows.length === 1 ? 'registro' : 'registros'}
                {fullList && currentList.search && (rows.length === 1 ? ' filtrado' : ' filtrados')} · {units}{' '}
                {units === 1 ? 'ID de unidad' : 'IDs de unidad'}
              </strong>
              {undated > 0 && (
                <span className="undated" title="Registros sin fecha válida, fuera de la tendencia mensual">
                  <CalendarDays size={15} />
                  {undated} sin fecha
                </span>
              )}
            </div>
          </section>
          {!fullList || !rows.length ? chips : null}
          <AnimatePresence mode="wait">
            <motion.div
              className="content"
              key={page}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.21 }}
            >
              {!rows.length ? (
                <article className="panel empty">
                  <BusFront />
                  <h2>Sin registros</h2>
                  <p>Prueba con otro taller o periodo.</p>
                  <button className="primary" onClick={() => setFilters(defaults, true)}>
                    Limpiar filtros
                  </button>
                </article>
              ) : page === 2 ? (
                <Workshops
                  rows={rows}
                  open={(shop, status) => {
                    setFilters({ ...filters, shop, status })
                    navigate(1)
                  }}
                />
              ) : (
                <>
                  {!page && (
                    <>
                      <WorkshopChart
                        rows={rows}
                        view={viewRecord}
                        open={(shop, status) => {
                          setFilters({ ...filters, shop, status })
                          navigate(1)
                        }}
                      />
                      <Stats rows={rows} year={year} choose={choose} />
                      <section className="charts">
                        {rows.some((r) => r.date) ? (
                          <Trend
                            rows={rows}
                            year={year}
                            years={chartYears}
                            modifiedDay={source.day}
                            period={filters.year}
                            selectedMonth={filters.month}
                            change={setTrend}
                            openMonth={openMonth}
                          />
                        ) : (
                          <article className="panel empty">
                            <CalendarDays />
                            <h2>Sin fechas válidas de ingreso</h2>
                          </article>
                        )}
                        <Distribution rows={rows} choose={choose} />
                      </section>
                    </>
                  )}
                  <Table
                    key={JSON.stringify(filters)}
                    showFilters={() => open('Filtros')}
                    filterCount={active}
                    types={types}
                    unitType={filters.type}
                    changeType={change('type')}
                    list={currentList}
                    pageSize={pageSize}
                    changeSize={(size) => {
                      setPageSize(size)
                      resetPages()
                    }}
                    setList={parts ? setPartsList : page === 1 ? setUnitsList : setSummaryList}
                    scrollPosition={scrollPosition}
                    rows={rows}
                    reportRows={data.rows}
                    parts={parts}
                    chips={fullList ? chips : null}
                    all={fullList}
                    openAll={() => {
                      setUnitsList({
                        ...unitsList,
                        search: summaryList.search,
                        field: summaryList.field,
                        page: 0,
                        chosen: undefined,
                      })
                      unitsScroll.current = 0
                      navigate(1)
                    }}
                    view={viewRecord}
                  />
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <footer className="reading-note">
            <CircleAlert size={15} />
            <span>
              Estatus y días por registro de Excel. Una unidad puede repetirse.{' '}
              <button className="link" onClick={() => open('Guía de lectura')}>
                Guía de lectura
              </button>
            </span>
          </footer>
        </main>
      </div>
      {modal && (
        <Dialog
          title={modal}
          close={() => setModal('')}
          returnTo={modal.startsWith('Unidad ') ? pages[page] : undefined}
        >
          {modal === 'Filtros' ? (
            <>
              <div className="filter-fields">
                <div>
                  <p>Taller</p>
                  <Select
                    label="Taller"
                    options={shops}
                    empty="Todos los talleres"
                    value={filters.shop}
                    icon={<Warehouse size={16} />}
                    onChange={change('shop')}
                  />
                </div>
                {!parts && (
                  <div>
                    <p>Estatus</p>
                    <Select
                      label="Estatus"
                      empty="Todos los estatus"
                      options={[...Object.keys(statuses), bothPriorities]}
                      value={filters.status}
                      onChange={change('status')}
                    />
                  </div>
                )}
                <div>
                  <p>Tipo de unidad</p>
                  <Select
                    label="Tipo de unidad"
                    empty="Todos los tipos"
                    options={types}
                    value={filters.type}
                    onChange={change('type')}
                  />
                </div>
                <div>
                  <p>Marca</p>
                  <Select
                    label="Marca"
                    empty="Todas las marcas"
                    options={brands}
                    value={filters.brand}
                    onChange={change('brand')}
                  />
                </div>
                <div>
                  <p>Año de ingreso</p>
                  <Select
                    label="Año de ingreso"
                    empty="Todos los años"
                    options={[...years, 'Sin fecha']}
                    value={filters.year}
                    onChange={change('year')}
                  />
                </div>
                {filters.year !== 'Sin fecha' && (
                  <div>
                    <p>Mes de ingreso</p>
                    <Select
                      label="Mes de ingreso"
                      empty="Todos los meses"
                      options={months}
                      value={filters.month}
                      onChange={change('month')}
                    />
                  </div>
                )}
                <div>
                  <p>Días en Excel</p>
                  <Select
                    label="Días en Excel"
                    empty="Cualquier duración"
                    options={ageRanges}
                    value={filters.age}
                    onChange={change('age')}
                  />
                </div>
                <div>
                  <p>Hoja de Excel</p>
                  <Select
                    label="Hoja de Excel"
                    empty="Todas las hojas"
                    options={sheets}
                    value={filters.sheet}
                    onChange={change('sheet')}
                  />
                </div>
              </div>
              <div className="filter-actions">
                <button className="link" disabled={!active} onClick={() => setFilters(defaults, true)}>
                  Limpiar filtros
                </button>
                <button className="primary" onClick={() => setModal('')}>
                  Ver {resultCount} {resultCount === 1 ? 'registro' : 'registros'}
                </button>
              </div>
            </>
          ) : modal === 'Subir Excel' ? (
            <ExcelUpload report={data} apply={apply} expired={refresh} cancel={() => setModal('')} />
          ) : modal === 'Fuente de datos' ? (
            <>
              <h4>
                <FileSpreadsheet size={20} /> Reporte de mantenimiento
              </h4>
              <p>Última modificación del archivo · {source.label}</p>
              <p>
                Los ingresos sin fecha válida se incluyen en todos los periodos y se excluyen de la tendencia
                mensual.
              </p>
              <p>
                Fecha de corte operativo por confirmar. Un identificador puede aparecer con distintos estatus
                en varias filas.
              </p>
              <p>
                El lector toma el valor de la primera celda de cada rango combinado. Si el rango ocupa la
                columna de unidad, ese valor puede contar como identificador.
              </p>
              <p>
                {data.rows.length} registros en {data.sheets.length} hojas de detalle
              </p>
              <ul>
                {data.sheets.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <button
                className="primary"
                onClick={() => {
                  setModal('')
                  refresh()
                }}
              >
                <RefreshCw size={16} />
                Actualizar datos
              </button>
            </>
          ) : modal === 'Guía de lectura' ? (
            <>
              <h4>Registros y unidades</h4>
              <p>
                Cada fila con unidad o Eco cuenta como un registro. Una unidad puede aparecer en varias hojas
                o fechas. Cada identificador distinto cuenta una vez entre los registros filtrados. El estatus
                de una fila describe ese registro. Para saber si la unidad sigue detenida, confirma su
                situación con el taller.
              </p>
              <h4>Pendientes por taller</h4>
              <p>
                El nombre del taller muestra sus tres registros con más días en Excel. El total abre su lista.
                Cada segmento abre los registros de ese taller y estatus, ordenados de mayor a menor por días
                registrados.
              </p>
              <h4>Refacciones pendientes</h4>
              <p>
                Se incluyen los registros con estatus «Refacción pendiente». Una fila puede contener varias
                piezas. «Con detalle» usa las columnas de refacciones y compras. «Por confirmar» muestra lo
                anotado en Entrega almacén de Bonfil. Verifica con el taller qué piezas faltan. En Llantas se
                indica la cantidad y la medida de Falla/Reparación. «Sin especificar» indica que falta
                información para identificar la pieza.
              </p>
              <h4>Fechas y días</h4>
              <p>
                Las gráficas de ingresos usan la fecha de entrada y el año de la gráfica. Los totales incluyen
                las filas sin fecha cuando eliges todos los periodos. Los días provienen del valor guardado en
                Excel. Selecciona un mes para consultar sus ingresos. La comparación usa el mismo mes del año
                anterior y respeta los filtros activos. La diferencia usa todos los registros del mes, incluso
                si uno de los meses es parcial. La última modificación del archivo es una referencia, no un
                cierre confirmado.
              </p>
              <h4>Estatus</h4>
              <p>
                En reparación incluye reparaciones mayores y en proceso. Otros agrupa los demás estados, como
                baja, pago o diagnóstico. Abre una fila para consultar el texto original y su hoja.
              </p>
              <h4>Talleres</h4>
              <p>
                Chachalacas reúne Miguel y Suspensión. En Llantas y Liberadas Suspensión se usa la sucursal
                para distinguir Chachalacas de Playa del Carmen. La ficha conserva la hoja y fila originales.
                Se excluyen resúmenes, catálogos y hojas ocultas.
              </p>
            </>
          ) : modal === 'Mi cuenta' ? (
            <Account logout={logout} />
          ) : (
            detail && <DetailCard row={detail} reportRows={data.rows} close={() => setModal('')} />
          )}
        </Dialog>
      )}
    </div>
  )
}

function App() {
  const [data, setData] = useState<Data>()
  const [login, setLogin] = useState(false)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const revision = useRef(0)
  const [firstUpload, setFirstUpload] = useState(false)
  const [generation, setGeneration] = useState(0)
  const [published, setPublished] = useState(false)
  function apply(next: Data) {
    revision.current++
    setFirstUpload(false)
    setBusy(false)
    setError('')
    setData(next)
    setGeneration((n) => n + 1)
    setPublished(true)
    window.scrollTo({ top: 0 })
  }
  async function load() {
    const current = ++revision.current
    setPublished(false)
    setBusy(true)
    setFirstUpload(false)
    setLogin(false)
    setError('')
    try {
      const report = await request('report')
      if (current === revision.current) setData(report)
    } catch (code) {
      if (current !== revision.current) return
      setData(undefined)
      if (code === 401) setLogin(true)
      else if (code === 404) setFirstUpload(true)
      else
        setError(
          code === 503
            ? 'No se pudo leer el Excel. Comprueba la ubicación y el formato del archivo.'
            : 'No se pudo conectar al servidor.',
        )
    } finally {
      if (current === revision.current) setBusy(false)
    }
  }
  async function logout() {
    revision.current++
    setFirstUpload(false)
    setData(undefined)
    setBusy(true)
    try {
      await request('logout', {})
      setLogin(true)
    } catch {
      setError('No se pudo cerrar la sesión. Vuelve a intentarlo.')
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void load()
  }, [])
  useEffect(() => {
    if (!data) return
    const timer = setInterval(() => void load(), 300000)
    return () => clearInterval(timer)
  }, [data])
  if (login) return <Login onLogin={load} />
  if (data)
    return (
      <>
        <Dashboard key={generation} data={data} apply={apply} refresh={load} busy={busy} logout={logout} />
        {published && (
          <aside role="status" className="excel-success">
            <FileSpreadsheet size={19} />
            Excel actualizado · {data.rows.length} registros
            <button aria-label="Cerrar aviso" onClick={() => setPublished(false)}>
              <X size={18} />
            </button>
          </aside>
        )}
      </>
    )
  if (firstUpload)
    return (
      <main className="first-upload">
        <article className="panel">
          <Logo />
          <h1>Sube tu primer Excel</h1>
          <ExcelUpload apply={apply} expired={load} />
          <div className="upload-links">
            <button className="link" onClick={load}>
              Actualizar datos
            </button>
            <button className="link" onClick={logout}>
              Cerrar sesión
            </button>
          </div>
        </article>
      </main>
    )
  return (
    <div className="loading">
      {busy ? (
        <>
          <LoaderCircle className="spin" />
          Cargando reportes…
        </>
      ) : (
        <>
          <CircleAlert />
          <p role="alert">{error}</p>
          <button className="primary" onClick={error.includes('sesión') ? logout : load}>
            Reintentar
          </button>
        </>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
