import { fichas, profe } from '../data/profe.js'

export function Ayuda({ onClose }) {
  return (
    <div className="ficha">
      <p>Estás en el colegio virtual del {profe.apodo}. Así se juega:</p>
      <ol className="pasos">
        <li>Haz clic en el piso y tu personaje camina hasta ahí.</li>
        <li>Camina hasta la puerta roja del colegio para entrar a la sala.</li>
        <li>Dentro, haz clic en los muebles para conocer al profe.</li>
        <li>Cada mueble te regala un objeto que se guarda en tu mano.</li>
      </ol>
      <p className="nota">También puedes caminar con las flechas del teclado y escribir abajo para hablar.</p>
      {onClose && (
        <button className="boton" onClick={onClose}>
          Comenzar a explorar
        </button>
      )}
    </div>
  )
}

export default function Ficha({ id }) {
  const f = fichas[id]
  if (!f) return null
  return (
    <div className="ficha">
      {f.intro && <p className="ficha-intro">{f.intro}</p>}
      {f.parrafos?.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {f.filas && (
        <dl className="filas">
          {f.filas.map((r) => (
            <div key={r.a + r.b}>
              <dt>{r.a}</dt>
              <dd>{r.b}</dd>
            </div>
          ))}
        </dl>
      )}
      {f.nota && <p className="nota">{f.nota}</p>}
      {f.correo && (
        <a className="boton" href={`mailto:${f.correo}`}>
          Escribir un correo
        </a>
      )}
    </div>
  )
}
