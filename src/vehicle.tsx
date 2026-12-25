import { CircleHelp } from 'lucide-react'
import coach from './autobus.png'
import van from './van.webp'
import minibus from './minibus.webp'
import suv from './suv.webp'
import compact from './compacto.webp'

function illustration(type: string) {
  if (/^(?:SHORT\s*BUS|MIDI\s*BUS|MINI\s*BUS|MICROBUS)\b/i.test(type)) return minibus
  if (/^(?:AUTOB[UÚ]S|AUTOCAR|COACH)\b/i.test(type)) return coach
  if (/^(?:SUV|YUKON|NAVIGATOR|ESCALADE)\b/i.test(type)) return suv
  if (/^(?:VAN|CAMIONETA|SPRINTER|TRANSPORTER)\b/i.test(type)) return van
  if (/^(?:AUTO COMPACTO|SED[AÁ]N|COMPACTO)\b/i.test(type)) return compact
}

export function Vehicle({ type, full = false }: { type: string; full?: boolean }) {
  const src = illustration(type)
  if (!src) return <CircleHelp size={full ? 68 : 19} aria-hidden="true" />
  return (
    <img
      src={src}
      alt={full ? 'Imagen ilustrativa por tipo de unidad' : ''}
      loading={full ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
