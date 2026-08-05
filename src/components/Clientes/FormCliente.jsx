import React, { useState, useEffect } from 'react';

function FormCliente({ clienteInicial, onSubmit, onCancel }) {
  const [nombre, setNombre] = useState('');
  const [ruc, setRuc] = useState('');
  const [telefono, setTelefono] = useState('');
  const [responsable, setResponsable] = useState('');

  useEffect(() => {
    if (clienteInicial) {
      setNombre(clienteInicial.nombre || '');
      setRuc(clienteInicial.ruc || '');
      setTelefono(clienteInicial.telefono || '');
      setResponsable(clienteInicial.responsable || '');
    } else {
      setNombre('');
      setRuc('');
      setTelefono('');
      setResponsable('');
    }
  }, [clienteInicial]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      nombre,
      ruc: ruc || null,
      telefono: telefono || null,
      responsable: responsable || null,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nombre (obligatorio)</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label>RUC</label>
        <input
          type="text"
          value={ruc}
          onChange={(e) => setRuc(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Teléfono</label>
        <input
          type="text"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Responsable</label>
        <input
          type="text"
          value={responsable}
          onChange={(e) => setResponsable(e.target.value)}
          placeholder="Nombre de la persona responsable"
        />
      </div>
      <div className="form-actions">
        <button type="submit">Guardar</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}

export default FormCliente;