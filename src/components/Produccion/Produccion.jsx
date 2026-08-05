import React from 'react'
import FormExtraccion from './FormExtraccion'
import ListaExtracciones from './ListaExtracciones'

const Produccion = () => {
  return (
    <section className="tab-content">
      <h2>Registrar Extracción</h2>
      <FormExtraccion />
      
      <h2>Extracciones de hoy</h2>
      <ListaExtracciones />
    </section>
  )
}

export default Produccion