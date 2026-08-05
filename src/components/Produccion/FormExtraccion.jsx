import React, { useState, useEffect } from 'react'
import { supabase } from '../../services/supabase'
import { useMateriales } from '../../hooks/useMateriales'

const FormExtraccion = () => {
  const { materiales } = useMateriales()
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().slice(0,10),
    material_id: '',
    cantidad: '',
    turno: 'mañana',
    frente: '',
    responsable: ''
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { material_id, cantidad, turno, frente, responsable, fecha } = formData
    const extraccion = {
      fecha,
      material_id: parseInt(material_id),
      cantidad: parseFloat(cantidad),
      turno,
      frente,
      responsable
    }
    const { error } = await supabase.from('extracciones').insert([extraccion])
    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('Extracción registrada')
      // Reiniciar formulario (excepto fecha)
      setFormData({
        fecha: formData.fecha,
        material_id: '',
        cantidad: '',
        turno: 'mañana',
        frente: '',
        responsable: ''
      })
      // Aquí podrías disparar un evento para recargar la lista
      window.dispatchEvent(new Event('recargarExtracciones'))
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Fecha</label>
      <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} required />

      <label>Material</label>
      <select name="material_id" value={formData.material_id} onChange={handleChange} required>
        <option value="">Selecciona...</option>
        {materiales.map(m => (
          <option key={m.id} value={m.id}>{m.nombre}</option>
        ))}
      </select>

      <label>Cantidad (m³)</label>
      <input type="number" name="cantidad" step="0.01" min="0.01" value={formData.cantidad} onChange={handleChange} required />

      <label>Turno</label>
      <select name="turno" value={formData.turno} onChange={handleChange} required>
        <option value="mañana">Mañana</option>
        <option value="tarde">Tarde</option>
        <option value="noche">Noche</option>
      </select>

      <label>Frente</label>
      <input type="text" name="frente" placeholder="Ej: Cantera Norte" value={formData.frente} onChange={handleChange} />

      <label>Responsable</label>
      <input type="text" name="responsable" value={formData.responsable} onChange={handleChange} />

      <button type="submit">Registrar</button>
    </form>
  )
}

export default FormExtraccion