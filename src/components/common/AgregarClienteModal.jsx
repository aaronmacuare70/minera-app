import React, { useState } from 'react';
import { useClientes } from '../../hooks/useClientes';

const AgregarClienteModal = ({ isOpen, onClose, onClienteAgregado }) => {
  const { agregarCliente, loading } = useClientes();
  const [nombre, setNombre] = useState('');
  const [responsable, setResponsable] = useState('');
  const [ruc, setRuc] = useState('');
  const [telefono, setTelefono] = useState('');
  const [limiteCredito, setLimiteCredito] = useState(0);
  const [diasCredito, setDiasCredito] = useState(30);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    const nuevoCliente = {
      nombre: nombre.trim(),
      responsable: responsable.trim() || null,
      ruc: ruc.trim() || null,
      telefono: telefono.trim() || null,
      limite_credito: parseFloat(limiteCredito) || 0,
      dias_credito: parseInt(diasCredito) || 30,
    };
    const clienteCreado = await agregarCliente(nuevoCliente);
    if (clienteCreado) {
      alert('Cliente agregado exitosamente');
      setNombre('');
      setResponsable('');
      setRuc('');
      setTelefono('');
      setLimiteCredito(0);
      setDiasCredito(30);
      if (onClienteAgregado) onClienteAgregado(clienteCreado);
      onClose();
    } else {
      alert('Error al agregar cliente');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
      <div className="modal-content" style={{ background: 'white', padding: '2rem', borderRadius: '8px', maxWidth: '500px', width: '100%' }}>
        <h3>Agregar Nuevo Cliente</h3>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Nombre *</label>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </div>
          <div>
            <label>Responsable</label>
            <input type="text" value={responsable} onChange={(e) => setResponsable(e.target.value)} />
          </div>
          <div>
            <label>RUC</label>
            <input type="text" value={ruc} onChange={(e) => setRuc(e.target.value)} />
          </div>
          <div>
            <label>Teléfono</label>
            <input type="text" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
          <div>
            <label>Límite de crédito</label>
            <input type="number" step="0.01" min="0" value={limiteCredito} onChange={(e) => setLimiteCredito(e.target.value)} />
          </div>
          <div>
            <label>Días de crédito</label>
            <input type="number" min="1" value={diasCredito} onChange={(e) => setDiasCredito(e.target.value)} />
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose}>Cancelar</button>
            <button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgregarClienteModal;