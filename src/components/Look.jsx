import { useEffect, useRef } from 'react'
import { avatarSprite, AV_W, AV_H, PIELES, PELOS, POLERAS, PANTALONES, PEINADOS, randomLook } from '../game/avatar.js'

export function AvatarPreview({ look, view = 'front', scale = 3, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const g = c.getContext('2d')
    g.clearRect(0, 0, c.width, c.height)
    g.drawImage(avatarSprite(look, view, 0, false), 0, 0)
  }, [look, view])
  return <canvas ref={ref} width={AV_W} height={AV_H} className={`preview ${className || ''}`} style={{ width: AV_W * scale, height: AV_H * scale }} aria-hidden="true" />
}

const OPCIONES = [
  { k: 'skin', label: 'Piel', lista: PIELES },
  { k: 'hair', label: 'Color de pelo', lista: PELOS },
  { k: 'style', label: 'Peinado', lista: PEINADOS },
  { k: 'shirt', label: 'Polera', lista: POLERAS },
  { k: 'pants', label: 'Pantalón', lista: PANTALONES },
]

export default function Look({ look, onChange }) {
  const cambiar = (k, lista, paso) => {
    const i = lista.indexOf(look[k])
    onChange({ ...look, [k]: lista[(i + paso + lista.length) % lista.length] })
  }
  return (
    <div className="look">
      <div className="look-vista">
        <AvatarPreview look={look} scale={4} />
        <AvatarPreview look={look} view="back" scale={4} />
      </div>
      <div className="look-opciones">
        {OPCIONES.map(({ k, label, lista }) => (
          <div className="look-fila" key={k}>
            <button className="boton chico" onClick={() => cambiar(k, lista, -1)} aria-label={`${label} anterior`}>
              {'<'}
            </button>
            <span>{label}</span>
            <button className="boton chico" onClick={() => cambiar(k, lista, 1)} aria-label={`${label} siguiente`}>
              {'>'}
            </button>
          </div>
        ))}
        <button className="boton verde" onClick={() => onChange(randomLook())}>
          Look al azar
        </button>
      </div>
    </div>
  )
}
