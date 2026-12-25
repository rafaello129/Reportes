import { useEffect, useState, useRef } from 'react'
import { Check, FileSpreadsheet, LoaderCircle, Upload } from 'lucide-react'
import { countUnits, request, sourceDate, type Data } from './data'
import './upload.css'

type Preview = {
  id: string
  sheets: string[]
  records: number
  units: number
  undated: number
  modified: string
}

export function ExcelUpload({
  report,
  apply,
  expired,
  cancel,
}: {
  report?: Data
  apply: (data: Data) => void
  expired: () => void
  cancel?: () => void
}) {
  const picker = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [preview, setPreview] = useState<Preview>()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const omitted = report?.sheets.filter((s) => !preview?.sheets.includes(s)) ?? []

  useEffect(() => {
    if (!preview) return
    return () => {
      // Un archivo descartado nunca se publica. La API también lo caduca a los diez minutos.
      void request('report/discard', { id: preview.id }).catch(() => undefined)
    }
  }, [preview])

  async function inspect(file: File) {
    setPreview(undefined)
    setName(file.name)
    if (!/\.xlsx$/i.test(file.name)) return setError('Selecciona un libro de Excel con extensión .xlsx.')
    if (!file.size || file.size > 5 * 1024 * 1024)
      return setError('Elige un Excel con contenido de hasta 5 MB.')
    setError('')
    setPending(true)
    try {
      setPreview(await request('report/preview', file))
    } catch (code) {
      if (code === 401) return expired()
      if (code === 409 || code === 429)
        setError(
          'Hay otra carga en curso o demasiados intentos. Espera un minuto y vuelve a elegir el archivo.',
        )
      else if (code === 413) setError('El Excel supera los 5 MB permitidos.')
      else if (code === 400 || code === 415)
        setError(
          'No se pudo validar el Excel. Revisa el formato, las hojas visibles y los encabezados de unidad, fecha y estatus.',
        )
      else setError('No se pudo obtener la vista previa. Revisa tu conexión y vuelve a elegir el archivo.')
    } finally {
      setPending(false)
    }
  }

  async function confirm() {
    if (!preview || pending) return
    setPending(true)
    setError('')
    try {
      apply(await request('report/confirm', { id: preview.id }))
    } catch (code) {
      if (code === 401) return expired()
      if (code === 409) {
        setPreview(undefined)
        setError(
          'La vista previa venció o el reporte cambió. Actualiza los datos y vuelve a elegir el Excel.',
        )
      } else {
        setError('No pudimos confirmar el guardado. Actualiza los datos antes de volver a intentarlo.')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="excel-upload" aria-busy={pending}>
      <p>
        Selecciona el reporte completo en formato .xlsx, hasta 5 MB. Revisa los conteos antes de confirmar.
      </p>
      <input
        ref={picker}
        type="file"
        accept=".xlsx"
        hidden
        aria-label="Archivo Excel"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0]
          e.currentTarget.value = ''
          if (file) void inspect(file)
        }}
      />
      <button className="excel-picker" disabled={pending} onClick={() => picker.current?.click()}>
        <FileSpreadsheet size={25} />
        <span>{name || 'Elegir archivo Excel'}</span>
        <Upload size={17} />
      </button>
      {pending && (
        <p role="status">
          <LoaderCircle className="spin" size={17} />
          {preview ? 'Guardando reporte…' : 'Validando el Excel…'}
        </p>
      )}
      {!!error && <p role="alert">{error}</p>}
      {preview && (
        <>
          <h3>Vista previa</h3>
          <div className="excel-counts" role="status">
            <span></span>
            <span>Actual</span>
            <strong>Nuevo</strong>
            <span>Registros</span>
            <span>{report?.rows.length ?? '—'}</span>
            <b>{preview.records}</b>
            <span>IDs de unidad</span>
            <span>{report ? countUnits(report.rows) : '—'}</span>
            <b>{preview.units}</b>
            <span>Hojas de detalle</span>
            <span>{report?.sheets.length ?? '—'}</span>
            <b>{preview.sheets.length}</b>
            <span>Sin fecha</span>
            <span>{report?.rows.filter((r) => !r.date).length ?? '—'}</span>
            <b>{preview.undated}</b>
          </div>
          <p>Modificación del Excel · {sourceDate(preview.modified).label}</p>
          {report && preview.modified < report.modified && (
            <p role="alert">Este archivo tiene una fecha de modificación anterior al reporte actual.</p>
          )}
          <details>
            <summary>Ver hojas incluidas ({preview.sheets.length})</summary>
            <ul>
              {preview.sheets.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </details>
          {omitted.length > 0 && (
            <p role="alert">
              Faltan hojas del reporte actual: {omitted.join(', ')}. Sus registros quedarán fuera al
              confirmar.
            </p>
          )}
          <p>
            {report
              ? 'Al confirmar, este archivo reemplazará el reporte completo para todos los usuarios.'
              : 'Al confirmar, este archivo será el primer reporte.'}
          </p>
        </>
      )}
      <div className="excel-actions">
        {cancel && (
          <button className="link" onClick={cancel} disabled={pending}>
            Cancelar
          </button>
        )}
        {preview && (
          <button className="primary" disabled={pending} onClick={confirm}>
            <Check size={17} /> {report ? 'Reemplazar reporte' : 'Publicar reporte'}
          </button>
        )}
      </div>
    </section>
  )
}
