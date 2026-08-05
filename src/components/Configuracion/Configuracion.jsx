import React, { useState, useEffect } from 'react';
import { useConfiguracion } from '../../hooks/useConfiguracion';

const Configuracion = () => {
  const { config, loading, actualizarConfiguracion } = useConfiguracion();
  const [editando, setEditando] = useState({});

  useEffect(() => {
    if (config) {
      setEditando({ ...config });
    }
  }, [config]);

  const handleChange = (clave, valor) => {
    setEditando(prev => ({ ...prev, [clave]: valor }));
  };

  const handleSave = async (clave) => {
    const valor = editando[clave];
    if (await actualizarConfiguracion(clave, valor)) {
      alert('Configuración actualizada');
    } else {
      alert('Error al actualizar');
    }
  };

  if (loading) return <p>Cargando configuración...</p>;

  const grupos = {
    Empresa: ['empresa_nombre', 'empresa_ruc', 'empresa_direccion', 'empresa_telefono'],
    Ventas: ['venta_plazo_maximo', 'venta_interes_mora', 'venta_dias_gracia', 'venta_moneda', 'venta_impuesto'],
    Inventario: ['inventario_stock_minimo'],
    Facturación: ['factura_serie', 'factura_formato']
  };

  const renderCampo = (clave) => {
    const valor = editando[clave] || '';
    return (
      <div key={clave} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label style={{ width: '200px', fontWeight: 'bold' }}>{clave.replace(/_/g, ' ').toUpperCase()}</label>
        <input
          type={typeof valor === 'number' ? 'number' : 'text'}
          value={valor}
          onChange={(e) => handleChange(clave, e.target.value)}
          style={{ flex: 1 }}
        />
        <button onClick={() => handleSave(clave)}>Guardar</button>
      </div>
    );
  };

  return (
    <div className="tab-content">
      <h2>⚙️ Configuración del Sistema</h2>
      {Object.entries(grupos).map(([grupo, claves]) => (
        <fieldset key={grupo} style={{ marginBottom: '1.5rem' }}>
          <legend>{grupo}</legend>
          {claves.map(clave => renderCampo(clave))}
        </fieldset>
      ))}
    </div>
  );
};

export default Configuracion;