import React, { useState } from 'react';
import FormVenta from './FormVenta';
import ListaVentas from './ListaVentas';

const Ventas = () => {
  const [refresh, setRefresh] = useState(false);

  const handleVentaRegistrada = () => {
    setRefresh(prev => !prev);
  };

  return (
    <section className="tab-content">
      <h2>Nueva Venta</h2>
      <FormVenta onVentaRegistrada={handleVentaRegistrada} />
      
      <h2>Ventas de hoy</h2>
      <ListaVentas refresh={refresh} />
    </section>
  );
};

export default Ventas;