import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';
import { useClientes } from '../../hooks/useClientes';
import AgregarClienteModal from '../common/AgregarClienteModal';
import { useConfiguracion } from '../../hooks/useConfiguracion';

const hoy = new Date().toLocaleDateString('en-CA');

function FormVenta({ onVentaRegistrada }) {
  const { clientes, agregarCliente } = useClientes();
  const { config } = useConfiguracion();
  const [materiales, setMateriales] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [tipoPago, setTipoPago] = useState('contado');
  const [plazoDias, setPlazoDias] = useState(parseInt(config.venta_plazo_maximo) || 30);
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [lineas, setLineas] = useState([
    { material_id: '', cantidad: '', precio: '' }
  ]);
  const [showModalCliente, setShowModalCliente] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  useEffect(() => {
    cargarMateriales();
  }, []);

  useEffect(() => {
    if (tipoPago === 'credito' && plazoDias) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() + parseInt(plazoDias));
      setFechaVencimiento(fecha.toISOString().slice(0, 10));
    } else {
      setFechaVencimiento('');
    }
  }, [tipoPago, plazoDias]);

  useEffect(() => {
    const cliente = clientes.find(c => c.id === parseInt(clienteId));
    setClienteSeleccionado(cliente);
    if (cliente) {
      setPlazoDias(cliente.dias_credito || parseInt(config.venta_plazo_maximo) || 30);
    }
  }, [clienteId, clientes, config]);

  const cargarMateriales = async () => {
    const { data, error } = await supabase.from('materiales').select('id, nombre, precio_venta_base');
    if (error) console.error('Error cargando materiales:', error);
    else setMateriales(data || []);
  };

  const handleLineaChange = (index, field, value) => {
    const nuevas = [...lineas];
    nuevas[index][field] = value;
    if (field === 'material_id') {
      const mat = materiales.find(m => m.id === parseInt(value));
      if (mat) nuevas[index].precio = mat.precio_venta_base;
    }
    setLineas(nuevas);
  };

  const agregarLinea = () => {
    setLineas([...lineas, { material_id: '', cantidad: '', precio: '' }]);
  };

  const quitarLinea = (index) => {
    if (lineas.length <= 1) return;
    const nuevas = lineas.filter((_, i) => i !== index);
    setLineas(nuevas);
  };

  const calcularTotal = () => {
    let total = 0;
    lineas.forEach(linea => {
      const cant = parseFloat(linea.cantidad) || 0;
      const prec = parseFloat(linea.precio) || 0;
      total += cant * prec;
    });
    return total.toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!clienteId) {
      alert('Selecciona un cliente');
      return;
    }

    const detalles = lineas
      .filter(linea => linea.material_id && parseFloat(linea.cantidad) > 0 && parseFloat(linea.precio) > 0)
      .map(linea => ({
        material_id: parseInt(linea.material_id),
        cantidad: parseFloat(linea.cantidad),
        precio: parseFloat(linea.precio)
      }));

    if (detalles.length === 0) {
      alert('Agrega al menos un material con cantidad y precio válidos');
      return;
    }

    const cliente = clientes.find(c => c.id === parseInt(clienteId));
    if (tipoPago === 'credito') {
      const totalVenta = parseFloat(calcularTotal());
      if (cliente.limite_credito > 0 && (cliente.saldo_pendiente + totalVenta) > cliente.limite_credito) {
        alert(`El cliente excede su límite de crédito. Límite: ${cliente.limite_credito}, Saldo actual: ${cliente.saldo_pendiente}`);
        return;
      }
    }

    try {
      const { data, error } = await supabase.rpc('registrar_venta', {
        _cliente_id: parseInt(clienteId),
        _detalles: detalles,
        _tipo_pago: tipoPago,
        _plazo_dias: tipoPago === 'credito' ? parseInt(plazoDias) : null,
        _fecha_vencimiento: tipoPago === 'credito' ? fechaVencimiento : null,
        _interes_mora: parseFloat(config.venta_interes_mora) || 0
      });

      if (error) throw error;

      alert(`Venta #${data} registrada correctamente`);
      setClienteId('');
      setTipoPago('contado');
      setLineas([{ material_id: '', cantidad: '', precio: '' }]);
      if (onVentaRegistrada) onVentaRegistrada();
    } catch (error) {
      alert('Error al registrar venta: ' + error.message);
    }
  };

  const handleClienteCreado = async (cliente) => {
    const nuevo = await agregarCliente(cliente);
    if (nuevo) {
      setClienteId(nuevo.id.toString());
      setShowModalCliente(false);
    }
    return nuevo;
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label>Cliente</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              required
            >
              <option value="">Selecciona...</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.responsable ? `(${c.responsable})` : ''}
                </option>
              ))}
            </select>
          </div>
          <button type="button" onClick={() => setShowModalCliente(true)}>+ Nuevo</button>
        </div>

        {clienteSeleccionado && (
          <div style={{ fontSize: '0.9rem', color: '#555', marginBottom: '0.5rem' }}>
            <span>Límite: ${clienteSeleccionado.limite_credito} | Saldo: ${clienteSeleccionado.saldo_pendiente}</span>
          </div>
        )}

        <div style={{ margin: '1rem 0' }}>
          <label>Tipo de pago</label>
          <select value={tipoPago} onChange={(e) => setTipoPago(e.target.value)}>
            <option value="contado">Contado</option>
            <option value="credito">Crédito</option>
          </select>
        </div>

        {tipoPago === 'credito' && (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label>Plazo (días)</label>
              <input
                type="number"
                value={plazoDias}
                onChange={(e) => setPlazoDias(parseInt(e.target.value) || 0)}
                min="1"
                style={{ width: '80px' }}
              />
            </div>
            <div>
              <label>Fecha de vencimiento</label>
              <input type="date" value={fechaVencimiento} readOnly style={{ background: '#f0f0f0' }} />
            </div>
          </div>
        )}

        <fieldset>
          <legend>Materiales</legend>
          <div id="detalle-venta">
            {lineas.map((linea, index) => (
              <div key={index} className="item-detalle">
                <label>Material</label>
                <select
                  value={linea.material_id}
                  onChange={(e) => handleLineaChange(index, 'material_id', e.target.value)}
                  required
                >
                  <option value="">Selecciona...</option>
                  {materiales.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre}</option>
                  ))}
                </select>
                <label>Cantidad</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={linea.cantidad}
                  onChange={(e) => handleLineaChange(index, 'cantidad', e.target.value)}
                  required
                />
                <label>Precio unitario</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={linea.precio}
                  onChange={(e) => handleLineaChange(index, 'precio', e.target.value)}
                  required
                />
                <button type="button" onClick={() => quitarLinea(index)}>✖</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={agregarLinea}>+ Agregar línea</button>
        </fieldset>

        <div id="total-venta">Total: ${calcularTotal()}</div>
        <button type="submit">Registrar Venta</button>
      </form>

      <AgregarClienteModal
        isOpen={showModalCliente}
        onClose={() => setShowModalCliente(false)}
        onClienteAgregado={handleClienteCreado}
      />
    </>
  );
}

export default FormVenta;