import React, { useState } from 'react';
import { useClientes } from '../../hooks/useClientes';
import FormCliente from './FormCliente';

function ListaClientes() {
  const { clientes, loading, error, crearCliente, actualizarCliente, eliminarCliente } = useClientes();
  const [editando, setEditando] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);

  const handleCrear = async (cliente) => {
    try {
      await crearCliente(cliente);
      setMostrarForm(false);
    } catch (err) {
      alert('Error al crear: ' + err.message);
    }
  };

  const handleActualizar = async (cliente) => {
    try {
      await actualizarCliente(editando.id, cliente);
      setEditando(null);
      setMostrarForm(false);
    } catch (err) {
      alert('Error al actualizar: ' + err.message);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este cliente?')) return;
    try {
      await eliminarCliente(id);
    } catch (err) {
      alert('Error al eliminar: ' + err.message);
    }
  };

  if (loading) return <p>Cargando clientes...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <button onClick={() => { setEditando(null); setMostrarForm(true); }}>Agregar Cliente</button>

      {mostrarForm && (
        <div className="modal">
          <h3>{editando ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
          <FormCliente
            clienteInicial={editando}
            onSubmit={editando ? handleActualizar : handleCrear}
            onCancel={() => { setMostrarForm(false); setEditando(null); }}
          />
        </div>
      )}

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>RUC</th>
            <th>Teléfono</th>
            <th>Responsable</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nombre}</td>
              <td>{cliente.ruc || '-'}</td>
              <td>{cliente.telefono || '-'}</td>
              <td>{cliente.responsable || '-'}</td>
              <td>
                <button onClick={() => { setEditando(cliente); setMostrarForm(true); }}>Editar</button>
                <button onClick={() => handleEliminar(cliente.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ListaClientes;