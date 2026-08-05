import React from 'react';
import ListaClientes from './ListaClientes';

function Clientes() {
  return (
    <section className="tab-content">
      <h2>Gestión de Clientes</h2>
      <ListaClientes />
    </section>
  );
}

export default Clientes;