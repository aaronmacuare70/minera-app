import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

export function useConfiguracion() {
  const [config, setConfig] = useState({});
  const [loading, setLoading] = useState(true);

  const cargarConfiguracion = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('configuracion')
      .select('clave, valor');
    if (error) {
      console.error('Error cargando configuración:', error);
    } else {
      const obj = {};
      data.forEach(item => { obj[item.clave] = item.valor; });
      setConfig(obj);
    }
    setLoading(false);
  };

  const actualizarConfiguracion = async (clave, valor) => {
    const { error } = await supabase
      .from('configuracion')
      .update({ valor, updated_at: new Date() })
      .eq('clave', clave);
    if (error) {
      console.error('Error actualizando configuración:', error);
      return false;
    }
    setConfig(prev => ({ ...prev, [clave]: valor }));
    return true;
  };

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  return { config, loading, cargarConfiguracion, actualizarConfiguracion };
}