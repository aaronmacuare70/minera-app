import React, { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { obtenerFechaLocal } from '../../utils/fecha'

const ListaExtracciones = () => {
  const [extracciones, setExtracciones] = useState([])

  const cargarExtracciones = async () => {
    const hoy = obtenerFechaLocal()
    const { data } = await supabase
      .from('extracciones')
      .select('materiales(nombre), cantidad, turno, frente')
      .eq('fecha', hoy)
    setExtracciones(data || [])
  }

  useEffect(() => {
    cargarExtracciones()
    // Recargar cuando se registre una nueva extracción
    const handleRecargar = () => cargarExtracciones()
    window.addEventListener('recargarExtracciones', handleRecargar)
    return () => window.removeEventListener('recargarExtracciones', handleRecargar)
  }, [])

  return (
    <table id="tabla-extracciones">
      <thead>
        <tr><th>Material</th><th>Cantidad</th><th>Turno</th><th>Frente</th></tr>
      </thead>
      <tbody>
        {extracciones.map((row, idx) => (
          <tr key={idx}>
            <td>{row.materiales.nombre}</td>
            <td>{row.cantidad} m³</td>
            <td>{row.turno}</td>
            <td>{row.frente || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default ListaExtracciones