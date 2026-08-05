import React, { useEffect } from 'react'

const DetalleVenta = ({ index, detalle, materiales, onChange }) => {
  // Cuando se selecciona un material, poner el precio base automáticamente
  useEffect(() => {
    if (detalle.material_id) {
      const material = materiales.find(m => m.id === parseInt(detalle.material_id))
      if (material && material.precio_venta_base) {
        onChange(index, 'precio', material.precio_venta_base.toString())
      }
    }
  }, [detalle.material_id, materiales, index, onChange])

  const handleChange = (e) => {
    const { name, value } = e.target
    onChange(index, name, value)
  }

  return (
    <div className="item-detalle">
      <label>Material</label>
      <select name="material_id" value={detalle.material_id} onChange={handleChange} required>
        <option value="">Selecciona...</option>
        {materiales.map(m => (
          <option key={m.id} value={m.id}>{m.nombre}</option>
        ))}
      </select>
      <label>Cantidad</label>
      <input type="number" name="cantidad" step="0.01" min="0.01" value={detalle.cantidad} onChange={handleChange} required />
      <label>Precio unitario</label>
      <input type="number" name="precio" step="0.01" min="0.01" value={detalle.precio} onChange={handleChange} required />
    </div>
  )
}

export default DetalleVenta