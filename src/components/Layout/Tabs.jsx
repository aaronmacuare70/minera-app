import React from 'react'

const Tabs = ({ activeTab, setActiveTab }) => {
  return (
    <nav>
      <ul>
        <li>
          <a 
            href="#" 
            className={activeTab === 'produccion' ? 'tab active' : 'tab'} 
            onClick={() => setActiveTab('produccion')}
          >
            Producción
          </a>
        </li>
        <li>
          <a 
            href="#" 
            className={activeTab === 'ventas' ? 'tab active' : 'tab'} 
            onClick={() => setActiveTab('ventas')}
          >
            Ventas
          </a>
        </li>
      </ul>
    </nav>
  )
}

export default Tabs