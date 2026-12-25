import { useState, type CSSProperties } from 'react'
import { ArrowDownWideNarrow, ArrowRight, ChevronRight, Warehouse } from 'lucide-react'
import { countUnits, statuses, unique, type RecordRow } from './data'
import { Distribution, priorityStatuses } from './charts'
import workshop from './taller.png'
import './workshops.css'

const labels = [...priorityStatuses, ...Object.keys(statuses).filter((k) => !priorityStatuses.includes(k))]
function legend(key: string) {
  return (
    <>
      <i className="series-dot" style={{ background: statuses[key] }} />
      {key}
    </>
  )
}

export function Workshops({
  rows,
  open,
}: {
  rows: RecordRow[]
  open: (shop: string, status: string) => void
}) {
  const [selected, setSelected] = useState('')
  const [alphabetic, setAlphabetic] = useState(false)
  const names = unique(rows.map((r) => r.shop))
  const shops = names.map((name) => {
    const list = rows.filter((r) => r.shop === name)
    const counts = labels.map((label) => list.filter((r) => r.status === label).length)
    return { name, list, counts }
  })
  if (!alphabetic) shops.sort((a, b) => b.list.length - a.list.length)
  const max = Math.max(...shops.map((s) => s.list.length))
  const columnMax = labels.map((_, j) => Math.max(...shops.map((s) => s.counts[j])))
  const selectedShop = shops.find((s) => s.name === selected) ?? shops[0]
  const total = selectedShop.list.length
  const pending = selectedShop.counts[0] + selectedShop.counts[1]
  const totals = labels.map((_, i) => shops.reduce((sum, shop) => sum + shop.counts[i], 0))
  function selectShop(name: string) {
    setSelected(name)
    if (window.matchMedia('(max-width:900px)').matches) {
      const detail = document.getElementById('current-shop')
      detail?.focus({ preventScroll: true })
      detail?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <>
      <div className="shop-layout">
        <article className="panel volume">
          <div className="section-title">
            <h2>Registros por taller</h2>
            <button
              className="shop-order"
              onClick={() => setAlphabetic(!alphabetic)}
              title="Cambiar orden de talleres"
            >
              {alphabetic ? 'A – Z' : 'Mayor a menor'} <ArrowDownWideNarrow size={16} />
            </button>
          </div>
          <p>
            {shops.length === 1 ? '1 taller' : shops.length + ' talleres'} ·{' '}
            {alphabetic ? 'Orden alfabético' : 'Ordenados por número de registros'}
          </p>
          <div className="color-key">
            {labels.map((key) => (
              <span key={key}>{legend(key)}</span>
            ))}
          </div>
          <div className="volume-chart">
            {shops.map((shop) => (
              <div key={shop.name} className="volume-row" data-selected={shop === selectedShop}>
                <button
                  aria-pressed={shop === selectedShop}
                  aria-controls="current-shop"
                  onClick={() => selectShop(shop.name)}
                >
                  <b>{shop.name}</b>
                  <span className="volume-track">
                    <span className="volume-stack" style={{ width: (shop.list.length / max) * 100 + '%' }}>
                      {shop.counts.map(
                        (v, i) =>
                          v > 0 && <i key={labels[i]} style={{ flex: v, background: statuses[labels[i]] }} />,
                      )}
                    </span>
                  </span>
                </button>
                <button
                  aria-label={'Ver ' + shop.list.length + ' registros de ' + shop.name}
                  onClick={() => open(shop.name, '')}
                >
                  {shop.list.length}
                  <ChevronRight size={16} />
                </button>
              </div>
            ))}
          </div>
        </article>
        <article className="panel shop-detail" id="current-shop" tabIndex={-1} aria-labelledby="current-name">
          <div className="workshop-cover">
            <span className="eyebrow">
              <Warehouse size={16} /> Taller seleccionado
            </span>
            <h2 id="current-name" aria-live="polite">
              {selectedShop.name}
            </h2>
            <p>
              {total} {total === 1 ? 'registro' : 'registros'} · {countUnits(selectedShop.list)} IDs de unidad
            </p>
            <img src={workshop} alt="Ilustración de referencia de un taller" />
          </div>
          <div className="shop-actions">
            <h3>
              Pendientes <b>{pending}</b>
            </h3>
            {priorityStatuses.map((key, i) => (
              <button
                className="shop-count-line"
                key={key}
                disabled={!selectedShop.counts[i]}
                onClick={() => open(selectedShop.name, key)}
              >
                {legend(key)} <b>{selectedShop.counts[i]}</b>
                <ChevronRight size={16} />
              </button>
            ))}
            <button className="primary" onClick={() => open(selectedShop.name, '')}>
              Ver {total === 1 ? 'el registro' : 'los ' + total + ' registros'} <ArrowRight size={16} />
            </button>
          </div>
        </article>
      </div>
      <article className="panel matrix">
        <h2>Estatus por taller</h2>
        <p>Selecciona una cifra para consultar sus registros.</p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Taller</th>
                {labels.map((key) => (
                  <th key={key}>
                    <span>{legend(key)}</span>
                  </th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((shop) => (
                <tr key={shop.name}>
                  <th scope="row">
                    <button onClick={() => open(shop.name, '')}>{shop.name}</button>
                  </th>
                  {shop.counts.map((n, j) => (
                    <td key={labels[j]}>
                      <button
                        disabled={!n}
                        onClick={() => open(shop.name, labels[j])}
                        aria-label={shop.name + ' · ' + labels[j] + ' · ' + n + ' registros'}
                        style={
                          {
                            '--cell': statuses[labels[j]],
                            '--pct': n ? 5 + Math.round((n / columnMax[j]) * 22) + '%' : '0%',
                          } as CSSProperties
                        }
                      >
                        {n}
                      </button>
                    </td>
                  ))}
                  <td>
                    <button onClick={() => open(shop.name, '')}>{shop.list.length}</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Total</th>
                {totals.map((v, i) => (
                  <td key={labels[i]}>{v}</td>
                ))}
                <td>{rows.length}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </article>
      <div className="shop-legend">
        <Distribution
          key={selectedShop.name}
          rows={selectedShop.list}
          title={'Estatus · ' + selectedShop.name}
          choose={(s) => open(selectedShop.name, s)}
        />
      </div>
    </>
  )
}
