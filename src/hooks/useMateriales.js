import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'

export const useMateriales = () => {
  const [materiales, setMateriales] = useState([])

  useEffect(() => {
    const cargar = async () => {
      const { data } = await supabase.from('materiales').select('id, nombre, precio_venta_base')
      setMateriales(data || [])
    }
    cargar()
  }, [])

  return { materiales }
}