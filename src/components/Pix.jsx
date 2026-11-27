import { useMemo } from 'react'
import { GRIDS, gridToSvg } from '../ui/pixels.js'

export default function Pix({ name, scale = 2, className, label }) {
  const html = useMemo(() => gridToSvg(GRIDS[name], scale), [name, scale])
  return (
    <span
      className={`pix ${className || ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
