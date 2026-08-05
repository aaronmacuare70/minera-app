import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabase';

const hoy = new Date().toLocaleDateString('en-CA');

function ListaVentas({ refresh }) {
  const [ventas, setVentas] = useState([]);

  const cargarVentas = async () => {
    const { data, error } = await supabase
      .from('ventas')
      .select(`
        id,
        clientes(nombre, responsable),
        total,
        created_at,
        tipo_pago,
        estado,
        fecha_vencimiento,
        interes_mora
      `)
      .eq('fecha', hoy)
      .order('id', { ascending: false });
    if (error) console.error('Error cargando ventas:', error);
    else setVentas(data || []);
  };

  useEffect(() => {
    cargarVentas();
  }, [refresh]);

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pagado': return 'green';
      case 'pendiente': return 'orange';
      case 'vencido': return 'red';
      default: return 'black';
    }
  };

  return (
    <table id="tabla-ventas">
      <thead>
        <tr>
          <th>#</th>
          <th>Cliente</th>
          <th>Responsable</th>
          <th>Total</th>
          <th>Tipo</th>
          <th>Estado</th>
          <th>Vencimiento</th>
          <th>Hora</th>
        </tr>
      </thead>
      <tbody>
        {ventas.map(venta => (
          <tr key={venta.id}>
            <td>{venta.id}</td>
            <td>{venta.clientes?.nombre || 'Sin cliente'}</td>
            <td>{venta.clientes?.responsable || '-'}</td>
            <td>${venta.total?.toFixed(2) || '0.00'}</td>
            <td>{venta.tipo_pago}</td>
            <td style={{ color: getEstadoColor(venta.estado), fontWeight: 'bold' }}>
              {venta.estado}
            </td>
            <td>{venta.fecha_vencimiento || '-'}</td>
            <td>{venta.created_at ? new Date(venta.created_at).toLocaleTimeString() : '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default ListaVentas;