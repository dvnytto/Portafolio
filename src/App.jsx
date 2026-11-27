import { useRef, useState } from 'react'
import GameClient from './components/GameClient.jsx'
import Pix from './components/Pix.jsx'
import { profe, objetos } from './data/profe.js'

function leerMano() {
  try {
    const v = JSON.parse(localStorage.getItem('mano'))
    if (Array.isArray(v) && v.includes('credencial')) return v
  } catch {
    return ['credencial']
  }
  return ['credencial']
}

export default function App() {
  const api = useRef(null)
  const [tengo, setTengoRaw] = useState(leerMano)
  const setTengo = (v) => {
    setTengoRaw(v)
    try {
      localStorage.setItem('mano', JSON.stringify(v))
    } catch {
      return
    }
  }

  return (
    <div className="pagina">
      <header className="cabecera">
        <div className="cielo" aria-hidden="true">
          <span className="nube n1" />
          <span className="nube n2" />
          <span className="nube n3" />
          <svg className="cordillera" viewBox="0 0 400 40" preserveAspectRatio="none" shape-rendering="crispEdges">
            <path d="M0 40V26h12v-4h10v-6h8v-8h6v-4h6v6h8v6h10v-4h8v-8h6v-6h8v6h6v8h10v6h12v-6h10v-10h8v-4h6v6h6v10h10v4h14v-6h8v-6h10v-6h6v8h8v8h12v4h10v-8h8v-10h8v8h6v6h10v6h12v-4h8v-8h10v8h8v10h14v4h12v-6h10v-8h8v6h8v8h10v4h10V40z" fill="#6a80ab" />
            <path d="M58 8h6v-4h6v6h-4v2h-8zM146 12h8v-4h6v6h-6v2h-8zM226 14h10v-6h6v8h-8v2h-8zM318 12h10v-8h8v8h-6v2h-12z" fill="#f3f7ff" />
          </svg>
        </div>
        <div className="cabecera-fila">
          <div className="marca">
            <h1 className="logo">
              <span>{profe.apodo}</span>
            </h1>
            <p className="bajada">
              Colegio virtual de {profe.ramo}. Camina por la plaza, entra a la sala y conoce a tu profe.
            </p>
          </div>
          <nav className="pestanas" aria-label="Lugares">
            <button onClick={() => api.current?.irA('plaza')}>Plaza</button>
            <button onClick={() => api.current?.irA('sala')}>Sala del profe</button>
            <button onClick={() => api.current?.ayuda()}>Cómo se juega</button>
          </nav>
        </div>
      </header>

      <main className="contenido">
        <GameClient tengo={tengo} setTengo={setTengo} apiRef={api} />

        <aside className="lateral">
          <section className="caja">
            <h2 className="caja-titulo">Hola, visita</h2>
            <div className="caja-cuerpo">
              <p>
                Este es el colegio del {profe.apodo}, profe de {profe.ramo} en el {profe.colegio}. Su sala está detrás de la puerta roja.
              </p>
              <button className="boton" onClick={() => api.current?.irA('sala')}>
                Ir directo a la sala
              </button>
            </div>
          </section>

          <section className="caja caja-azul">
            <h2 className="caja-titulo">Cómo moverte</h2>
            <div className="caja-cuerpo">
              <ul className="lista">
                <li>Haz clic en el piso para caminar.</li>
                <li>Haz clic en un mueble para mirarlo.</li>
                <li>Haz clic en una silla o banca para sentarte.</li>
                <li>Escribe abajo para hablar con el profe.</li>
              </ul>
            </div>
          </section>

          <section className="caja caja-roja">
            <h2 className="caja-titulo">Tu mano</h2>
            <div className="caja-cuerpo">
              <p>
                Llevas {tengo.length} de {objetos.length} objetos.
              </p>
              <ul className="mini-mano" aria-label="Objetos encontrados">
                {objetos.map((o) => (
                  <li key={o.id} className={tengo.includes(o.id) ? '' : 'falta'} title={tengo.includes(o.id) ? o.nombre : 'Por encontrar'}>
                    <Pix name={o.id} scale={2} label={tengo.includes(o.id) ? o.nombre : 'Objeto por encontrar'} />
                  </li>
                ))}
              </ul>
              <button className="boton verde" onClick={() => api.current?.abrirMano()}>
                Abrir la mano
              </button>
            </div>
          </section>
        </aside>
      </main>

      <footer className="pie">
        <p>
          {profe.colegio}, {profe.ciudad}. Hecho con cariño para la comunidad escolar.
        </p>
      </footer>
    </div>
  )
}
