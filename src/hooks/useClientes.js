import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export function useClientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cargarClientes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .order('nombre');
    if (error) {
      setError(error);
      console.error('Error cargando clientes:', error);
    } else {
      setClientes(data || []);
    }
    setLoading(false);
  };

  const agregarCliente = async (cliente) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('clientes')
      .insert([cliente])
      .select();
    if (error) {
      setError(error);
      console.error('Error agregando cliente:', error);
      setLoading(false);
      return null;
    }
    await cargarClientes();
    setLoading(false);
    return data ? data[0] : null;
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  return { clientes, loading, error, cargarClientes, agregarCliente };
}