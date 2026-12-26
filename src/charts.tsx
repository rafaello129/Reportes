import { useId, useState } from 'react'
import { Vehicle } from './vehicle'
import {
  Area,
  BarChart,
  CartesianGrid,
  Bar,
  ComposedChart,
  Sector,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Files,
  Wrench,
  PackageOpen,
  AlarmClock,
  ArrowRight,
  ChevronRight,
  Warehouse,
  ChevronDown,
  ChartSpline,
  ChartColumn,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { statuses, monthly, countUnits, unique, monthPeriod, shortDate, type RecordRow } from './data'

export function Select({
  label,
  options,
  value,
  onChange,
  icon,
  empty,
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
  icon?: React.ReactNode
  empty?: string
}) {
  return (
    <label className="select">
      {icon}
      <span>{value || empty}</span>
      <ChevronDown size={15} />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {empty && <option value="">{empty}</option>}
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  )
}
const cards = [
  { label: 'Total de registros', Icon: Files, color: '#537cfc', filter: '' },
  { label: 'En reparación', Icon: Wrench, color: statuses['En reparación'], filter: 'En reparación' },
  {
    label: 'Refacción pendiente',
    Icon: PackageOpen,
    color: statuses['Refacción pendiente'],
    filter: 'Refacción pendiente',
  },
  { label: 'Rezagados', Icon: AlarmClock, color: statuses['Rezagado'], filter: 'Rezagado' },
]
export function Stats({
  rows,
  year,
  choose,
}: {
  rows: RecordRow[]
  year: string
  choose: (s: string) => void
}) {
  const reduced = useReducedMotion()
  const units = countUnits(rows)
  return (
    <section className="stats">
      {cards.map(({ label, Icon, color, filter }, i) => {
        const data = filter ? rows.filter((r) => r.status === filter) : rows
        return (
          <motion.button
            type="button"
            key={label}
            className="panel stat"
            style={{ '--accent': color } as React.CSSProperties}
            initial={{ opacity: 0, y: 9 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.055 }}
            onClick={() => choose(filter)}
            title={year ? 'Ver registros · Ingresos mensuales de ' + year : 'Ver registros'}
          >
            <div className="stat-label">
              <i>
                <Icon size={20} />
              </i>
              {label}
            </div>
            <strong>{data.length}</strong>
            <span>
              {!filter
                ? units + (units === 1 ? ' ID de unidad' : ' IDs de unidad')
                : ((data.length * 100) / (rows.length || 1)).toFixed(1) + '% del total'}
            </span>
            {data.some((row) => row.date.startsWith(year) && row.date) && (
              <div className="spark" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly(data, year)} margin={{ top: 3, bottom: 0, left: 0, right: 0 }}>
                    <Bar
                      dataKey="value"
                      fill={color}
                      radius={[2, 2, 0, 0]}
                      isAnimationActive={!reduced}
                      animationDuration={650}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.button>
        )
      })}
    </section>
  )
}

export function Trend({
  rows,
  year,
  years,
  modifiedDay,
  period,
  selectedMonth,
  change,
  openMonth,
}: {
  rows: RecordRow[]
  year: string
  years: string[]
  modifiedDay: string
  period: string
  selectedMonth: string
  change: (y: string) => void
  openMonth: (year: string, month: string) => void
}) {
  const id = useId()
  const reduced = useReducedMotion()
  const [bars, setBars] = useState(false)
  const [compare, setCompare] = useState(true)
  const previousYear = String(Number(year) - 1)
  const canCompare = years.includes(previousYear)
  const comparing = compare && canCompare
  const previous = monthly(rows, previousYear)
  const points = monthly(rows, year).map((p, i) => ({
    ...p,
    previous: previous[i].value,
    interval: monthPeriod(year, p.month, modifiedDay),
    priorInterval: monthPeriod(previousYear, p.month, modifiedDay),
  }))
  const partial = points.find((p) => p.interval.partial && (!selectedMonth || selectedMonth === p.month))
  const snapshot = shortDate(modifiedDay)
  const laterEntries = points.some((p) => p.interval.after && p.value > 0)
  const total = points.reduce((sum, p) => sum + p.value, 0)
  const populated = points.filter((p) => p.value)
  const peak = populated.reduce((best, p) => (p.value > best.value ? p : best))
  const openPoint = (label: unknown, previous = false) => {
    const point = points.find((p) => p.month === label)
    if (point && (previous ? point.previous : point.value))
      openMonth(previous ? previousYear : year, point.month)
  }
  const animation = { isAnimationActive: !reduced, animationDuration: 650 }
  return (
    <article className="panel trend">
      <div className="section-title">
        <h2>Ingresos al taller</h2>
        <div className="chart-controls">
          <div className="chart-modes" role="group" aria-label="Tipo de gráfica">
            <button aria-pressed={!bars} title="Área" aria-label="Área" onClick={() => setBars(false)}>
              <ChartSpline size={17} />
            </button>
            <button aria-pressed={bars} title="Barras" aria-label="Barras" onClick={() => setBars(true)}>
              <ChartColumn size={17} />
            </button>
          </div>
          {years.length > 1 ? (
            <Select label="Año de la gráfica" options={years} value={year} onChange={change} />
          ) : (
            <span>{year}</span>
          )}
        </div>
      </div>
      <div className="trend-summary">
        <strong>{total}</strong>
        <span>
          ingresos en {selectedMonth} {year}
        </span>
        {canCompare && (
          <button
            aria-pressed={comparing}
            onClick={() => setCompare(!compare)}
            title="Comparar con el año anterior"
          >
            <i aria-hidden="true" />
            Comparar {previousYear}
          </button>
        )}
      </div>
      <div className="period-note">
        {partial && (
          <p>
            <b>
              {partial.month} {year}* · posible mes parcial.
            </b>{' '}
            Excel modificado el {snapshot}.{' '}
            {comparing && 'Periodo comparado: ' + partial.priorInterval.range + '.'}
          </p>
        )}
        {laterEntries && <p>Fechas posteriores a la modificación del Excel ({snapshot}).</p>}
        {!canCompare && (
          <p>
            {period
              ? 'El filtro de periodo limita la gráfica a ' + year + '.'
              : 'Sin registros de ' + previousYear + ' para comparar con los filtros activos.'}
          </p>
        )}
      </div>
      <div
        className="chart"
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          const month =
            event.currentTarget.querySelector<HTMLElement>('[data-active-month]')?.dataset.activeMonth
          if (month) openPoint(month)
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            key={year}
            onClick={({ activeLabel }, event) => {
              if (
                event.target instanceof Element &&
                event.target.closest('.recharts-bar, .recharts-active-dot')
              )
                return
              openPoint(activeLabel)
            }}
            data={points}
            margin={{ left: 0, right: 18, top: 14, bottom: 0 }}
            aria-label={
              'Ingresos mensuales de ' +
              year +
              '. Usa las flechas para recorrer los meses y Enter para abrir sus registros.'
            }
          >
            <defs>
              <linearGradient id={id + '-stroke'} x1="0" x2="1" y1="0" y2="0">
                <stop stopColor="#0ea7d6" />
                <stop offset=".55" stopColor="#05bfb3" />
                <stop offset="1" stopColor="#07bd8f" />
              </linearGradient>
              <linearGradient id={id + '-glow'} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#03c6a6" stopOpacity=".52" />
                <stop offset=".65" stopColor="#12d8d2" stopOpacity=".17" />
                <stop offset="1" stopColor="#13bcee" stopOpacity=".025" />
              </linearGradient>
              <linearGradient id={id + '-bars'} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="#18d6a7" />
                <stop offset="1" stopColor="#099eae" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="4 5" stroke="var(--line)" />
            <XAxis
              tick={{ fill: 'var(--muted)', fontSize: 13 }}
              dataKey="month"
              tickFormatter={(month) => (month === partial?.month ? month + '*' : month)}
              tickLine={false}
              axisLine={false}
              tickMargin={11}
              minTickGap={5}
              padding={bars ? undefined : { left: 8, right: 2 }}
            />
            <YAxis
              tick={{ fill: 'var(--muted)', fontSize: 13 }}
              domain={[0, 'auto']}
              width={36}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
            />
            <Tooltip
              cursor={bars ? { fill: '#6eacc421', radius: 6 } : { stroke: '#47b6b1', strokeDasharray: '4 4' }}
              isAnimationActive={false}
              content={({ active, label }) => {
                const point = points.find((p) => p.month === label)
                if (!active || !point) return null
                return (
                  <div className="chart-tip" data-active-month={point.month}>
                    <span>Ingresos · mes calendario</span>
                    <div>
                      <i />
                      {point.interval.range}
                      <b>{point.value}</b>
                    </div>
                    {comparing && (
                      <div>
                        <i />
                        {point.priorInterval.range}
                        <b>{point.previous}</b>
                      </div>
                    )}
                    {point.interval.partial && <small>Posible mes parcial · Excel del {snapshot}</small>}
                    {point.interval.after && <small>Posterior a la última modificación del Excel</small>}
                    {comparing && (
                      <small>
                        Diferencia de registros{' '}
                        <b>
                          {point.value > point.previous ? '+' : ''}
                          {point.value - point.previous}
                        </b>
                      </small>
                    )}
                    {(point.value > 0 || (comparing && point.previous > 0)) && (
                      <small>Selecciona el dato para ver los registros</small>
                    )}
                  </div>
                )
              }}
            />
            {bars ? (
              <Bar
                dataKey="value"
                name={year}
                fill={'url(#' + id + '-bars)'}
                onClick={(_, i) => openPoint(points[i].month)}
                radius={[5, 5, 0, 0]}
                maxBarSize={34}
                {...animation}
              />
            ) : (
              <Area
                type="monotone"
                name={year}
                dataKey="value"
                stroke={'url(#' + id + '-stroke)'}
                strokeWidth={3}
                fillOpacity={1}
                dot={({ cx, cy, index }) => (
                  <circle
                    key={index}
                    cx={cx}
                    cy={cy}
                    className="recharts-area-dot"
                    fill="var(--panel)"
                    stroke="#08b8a7"
                    strokeWidth={2}
                    r={3.5}
                    onClick={(e) => {
                      e.stopPropagation()
                      openPoint(points[index].month)
                    }}
                  />
                )}
                activeDot={({ cx, cy, index }) => (
                  <circle
                    cx={cx}
                    cy={cy}
                    fill="white"
                    stroke="#0eb09e"
                    strokeWidth={3}
                    r={6}
                    onClick={(e) => {
                      e.stopPropagation()
                      openPoint(points[index].month)
                    }}
                  />
                )}
                fill={'url(#' + id + '-glow)'}
                {...animation}
              />
            )}
            {comparing &&
              (bars ? (
                <Bar
                  dataKey="previous"
                  name={previousYear}
                  fill="var(--compare)"
                  onClick={(_, i) => openPoint(points[i].month, true)}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={34}
                  {...animation}
                />
              ) : (
                <Area
                  type="monotone"
                  name={previousYear}
                  dataKey="previous"
                  fill="none"
                  dot={false}
                  stroke="var(--compare)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  activeDot={({ cx, cy, index }) => (
                    <circle
                      cx={cx}
                      cy={cy}
                      fill="var(--compare)"
                      stroke="var(--panel)"
                      strokeWidth={2}
                      r={5}
                      onClick={(e) => {
                        e.stopPropagation()
                        openPoint(points[index].month, true)
                      }}
                    />
                  )}
                  {...animation}
                />
              ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="trend-readout">
        <button className="peak" onClick={() => openMonth(year, peak.month)}>
          Máximo{' '}
          <b>
            {peak.value} · {peak.month}
          </b>
        </button>
        <Select
          label="Ver ingresos del mes"
          empty="Ver mes"
          value=""
          options={populated.map((p) => p.month)}
          onChange={(month) => openMonth(year, month)}
        />
      </div>
    </article>
  )
}

export function Distribution({
  rows,
  choose,
  title = 'Distribución por estatus',
}: {
  rows: RecordRow[]
  choose: (s: string) => void
  title?: string
}) {
  const id = useId()
  const reduced = useReducedMotion()
  const [hover, setHover] = useState('')
  const data = [
    ...priorityStatuses,
    ...Object.keys(statuses).filter((key) => !priorityStatuses.includes(key)),
  ]
    .map((name) => ({ name, value: rows.filter((r) => r.status === name).length }))
    .filter((d) => d.value)
    .map((d, index) => ({
      ...d,
      fill: 'url(#' + id + index + ')',
      percent: ((100 * d.value) / rows.length).toFixed(1) + '%',
    }))
  const current = data.find((d) => d.name === hover)
  return (
    <article className="panel distribution">
      <h2>{title}</h2>
      <div className="breakdown">
        <div className="donut" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                {data.map((d, index) => (
                  <linearGradient key={d.name} id={id + index} x1="0" x2=".75" y1="0" y2="1">
                    <stop stopColor={'color-mix(in srgb, ' + statuses[d.name] + ' 75%, white)'} />
                    <stop offset=".62" stopColor={statuses[d.name]} />
                    <stop
                      offset="1"
                      stopColor={'color-mix(in srgb, ' + statuses[d.name] + ' 88%, #163469)'}
                    />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={data}
                dataKey="value"
                innerRadius="68%"
                outerRadius="91%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={data.length > 1 ? 1.6 : 0}
                cornerRadius={4}
                stroke="none"
                animationDuration={780}
                isAnimationActive={!reduced}
                shape={(props) => (
                  <Sector
                    {...props}
                    outerRadius={props.outerRadius + (current?.name === props.name ? 5 : 0)}
                    opacity={!current || current.name === props.name ? 1 : 0.34}
                  />
                )}
                onMouseEnter={(_, i) => setHover(data[i].name)}
                onMouseLeave={() => setHover('')}
                onClick={(_, i) => choose(data[i].name)}
              />
            </PieChart>
          </ResponsiveContainer>
          <div>
            <strong key={current?.name}>{current ? current.value : rows.length}</strong>
            <span>{current ? current.percent : 'Registros'}</span>
          </div>
        </div>
        <div className="legend">
          {data.map((d) => (
            <button
              key={d.name}
              style={{ '--series': statuses[d.name] } as React.CSSProperties}
              onFocus={() => setHover(d.name)}
              onBlur={() => setHover('')}
              onMouseEnter={() => setHover(d.name)}
              onMouseLeave={() => setHover('')}
              onClick={() => choose(d.name)}
            >
              <span>
                <i />
                {d.name}
              </span>
              <b>{d.value}</b>
              <small>{d.percent}</small>
              <span className="meter" aria-hidden="true">
                <motion.i
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: d.value / rows.length }}
                  transition={{ duration: reduced ? 0 : 0.62, ease: 'easeOut' }}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}

export const priorityStatuses = ['Rezagado', 'Refacción pendiente']
export const bothPriorities = 'Rezagos y refacciones pendientes'
export function WorkshopChart({
  rows,
  open,
  view,
}: {
  rows: RecordRow[]
  open: (shop: string, status: string) => void
  view: (row: RecordRow) => void
}) {
  const [selected, setSelected] = useState('')
  const reduced = useReducedMotion()
  const [selection, setSelection] = useState('')
  const [expanded, setExpanded] = useState(false)
  const pending = rows.filter((r) => priorityStatuses.includes(r.status))
  if (!pending.length)
    return (
      <article className="panel no-priorities">
        <h2>Pendientes por taller</h2>
        <p>Sin registros de rezago ni de refacción pendiente con estos filtros.</p>
      </article>
    )
  const names = unique(pending.map((row) => row.shop))
  const options = priorityStatuses.filter((status) => pending.some((r) => r.status === status))
  const focus = options.length === 1 ? options[0] : options.includes(selected) ? selected : ''
  const visible = focus ? pending.filter((r) => r.status === focus) : pending
  const units = countUnits(visible)
  const shops = names
    .map((name) => {
      const list = visible.filter((row) => row.shop === name)
      const counts = options.map((status) => ({
        status,
        count: list.filter((r) => r.status === status).length,
      }))
      return { name, counts, total: list.length, list }
    })
    .filter((d) => d.total > 0)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'es'))
  const max = shops[0].total
  const active = shops.find((s) => s.name === selection) ?? shops[0]
  const oldest = [...active.list].sort((a, b) => (b.days ?? -1) - (a.days ?? -1)).slice(0, 3)
  const group = focus || bothPriorities
  const limit = 5
  const shown = expanded ? shops : shops.slice(0, limit)
  const totals = options.map((status) => pending.filter((r) => r.status === status).length)
  const category = focus || priorityStatuses[0]
  const index = options.indexOf(category)
  const leader = shops.reduce((best, shop) =>
    shop.counts[index].count > best.counts[index].count ? shop : best,
  )
  const leadingCount = leader.counts[index].count
  const share = (count: number, total: number) => Number(((100 * count) / total).toFixed(1)) + '%'
  function selectWorkshop(name: string) {
    setSelection(name)
    if (window.matchMedia('(max-width: 940px)').matches) {
      const panel = document.getElementById('shop-queue')
      panel?.focus({ preventScroll: true })
      panel?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
    }
  }
  function compare(status: string) {
    setSelected(status)
    setSelection('')
    setExpanded(false)
  }
  return (
    <section className="workshop-overview" aria-label="Pendientes y detalle por taller">
      <article className="panel priorities">
        <div className="section-title">
          <h2>Pendientes por taller</h2>
          {shops.length > limit && (
            <button
              className="link expand-shops"
              aria-expanded={expanded}
              onClick={() => {
                if (expanded && !shops.slice(0, limit).includes(active)) setSelection('')
                setExpanded(!expanded)
              }}
            >
              {expanded ? 'Ver menos' : 'Ver ' + shops.length + ' talleres'} <ChevronDown size={16} />
            </button>
          )}
        </div>
        <p aria-live="polite">
          {visible.length} {visible.length === 1 ? 'registro' : 'registros'} · {units}{' '}
          {units === 1 ? 'ID de unidad' : 'IDs de unidad'}
        </p>
        <div className="priority-key" role="group" aria-label="Comparar pendientes">
          {options.length > 1 && (
            <button aria-pressed={!focus} onClick={() => compare('')}>
              Todos <b>{pending.length}</b>
            </button>
          )}
          {options.map((status, i) => (
            <button key={status} aria-pressed={focus === status} onClick={() => compare(status)}>
              <i className={status === priorityStatuses[0] ? 'late-series' : 'parts-series'} />
              {status === priorityStatuses[0] ? 'Rezagados' : 'Refacciones'}
              <b>{totals[i]}</b>
            </button>
          ))}
        </div>
        <div className="ranking" data-single={!!focus}>
          <div className="ranking-header" aria-hidden="true">
            <span>Taller</span>
            <span className="ranking-scale">
              <span>0</span>
              {max > 2 && <span>{Math.round(max / 2)}</span>}
              <span>{max}</span>
            </span>
            {!focus && (
              <>
                <span>Rezagos</span>
                <span>Refacc.</span>
              </>
            )}
            <span className="ranking-summary">
              <span>Total</span>
              <span title="Porcentaje de los registros visibles">% total</span>
            </span>
          </div>
          {shown.map((shop) => (
            <div key={shop.name} className="ranking-row" data-selected={shop === active}>
              <button
                className="shop-name"
                aria-pressed={shop === active}
                aria-controls="shop-queue"
                title="Mostrar los registros con más días en Excel"
                onClick={() => selectWorkshop(shop.name)}
              >
                {shop.name}
              </button>
              <div className="ranking-track">
                {shop.counts.map(
                  ({ status, count }) =>
                    count > 0 && (
                      <motion.button
                        key={status}
                        initial={{ width: 0 }}
                        animate={{ width: (100 * count) / max + '%' }}
                        transition={{ duration: reduced ? 0 : 0.4 }}
                        className={status === priorityStatuses[0] ? 'late-series' : 'parts-series'}
                        tabIndex={-1}
                        title={shop.name + ' · ' + status + ' · ' + count}
                        aria-label={'Ver ' + count + ' registros de ' + shop.name + ' · ' + status}
                        onClick={() => open(shop.name, status)}
                      />
                    ),
                )}
              </div>
              {!focus &&
                shop.counts.map(({ status, count }) => (
                  <button
                    key={status}
                    className="shop-breakdown"
                    disabled={!count}
                    title={shop.name + ' · ' + status}
                    aria-label={shop.name + ' · ' + count + ' · ' + status}
                    onClick={() => open(shop.name, status)}
                  >
                    {count || '—'}
                  </button>
                ))}
              <button
                className="shop-count ranking-summary"
                aria-label={
                  'Ver ' +
                  shop.total +
                  ' pendientes de ' +
                  shop.name +
                  ' · ' +
                  share(shop.total, visible.length) +
                  ' del total'
                }
                onClick={() => open(shop.name, group)}
              >
                <b>{shop.total}</b>
                <span>{share(shop.total, visible.length)}</span>
                <ChevronRight size={15} />
              </button>
            </div>
          ))}
        </div>
        {shops.length > 1 && (
          <button className="most-late" onClick={() => open(leader.name, category)}>
            <span>
              <b>{leader.name}</b> concentra el <b>{share(leadingCount, totals[index])}</b> de{' '}
              {category === priorityStatuses[0] ? 'los rezagos' : 'las refacciones pendientes'}.
            </span>
            <strong>
              {leadingCount} de {totals[index]}
            </strong>
            <ArrowRight size={16} />
          </button>
        )}
      </article>
      <article className="panel work-queue" id="shop-queue" tabIndex={-1} aria-labelledby="queue-title">
        <div className="queue-heading">
          <h2 id="queue-title" aria-live="polite">
            {active.name}
          </h2>
          <span>{active.total}</span>
          <Warehouse size={20} />
        </div>
        <p>Registros con más días en Excel</p>
        <div className="queue-entries">
          {oldest.map((r) => (
            <button key={r.sheet + r.row} onClick={() => view(r)}>
              <i className="vehicle-icon">
                <Vehicle type={r.type} />
              </i>
              <span className="queue-unit">
                <b>{r.id}</b>
                <span>
                  <i className={r.status === priorityStatuses[0] ? 'late-series' : 'parts-series'} />
                  {r.status}
                </span>
              </span>
              <strong>{r.days === null ? 'Sin dato' : r.days + (r.days === 1 ? ' día' : ' días')}</strong>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        <button className="queue-all" onClick={() => open(active.name, group)}>
          Ver {active.total === 1 ? 'el registro' : 'los ' + active.total + ' registros'}{' '}
          <ArrowRight size={16} />
        </button>
      </article>
    </section>
  )
}
