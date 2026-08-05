import React, { useState } from 'react';
import Produccion from './components/Produccion/Produccion';
import Ventas from './components/Ventas/Ventas';
import Configuracion from './components/Configuracion/Configuracion';

function App() {
  const [tabActiva, setTabActiva] = useState('produccion');

  return (
    <main className="container">
      <h1>⛏️ Sistema de Gestión</h1>
      <nav>
        <ul>
          <li>
            <a
              href="#"
              className={`tab ${tabActiva === 'produccion' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTabActiva('produccion'); }}
            >
              Producción
            </a>
          </li>
          <li>
            <a
              href="#"
              className={`tab ${tabActiva === 'ventas' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTabActiva('ventas'); }}
            >
              Ventas
            </a>
          </li>
          <li>
            <a
              href="#"
              className={`tab ${tabActiva === 'configuracion' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTabActiva('configuracion'); }}
            >
              Configuración
            </a>
          </li>
        </ul>
      </nav>
      <div className="tab-content" style={{ display: tabActiva === 'produccion' ? 'block' : 'none' }}>
        <Produccion />
      </div>
      <div className="tab-content" style={{ display: tabActiva === 'ventas' ? 'block' : 'none' }}>
        <Ventas />
      </div>
      <div className="tab-content" style={{ display: tabActiva === 'configuracion' ? 'block' : 'none' }}>
        <Configuracion />
      </div>
    </main>
  );
}

export default App;