import { supabaseAdmin } from './supabase'

interface Usuario {
  id: number
  nombre: string
  apellido: string
  email: string
  password: string
  creado_en: string
}

interface Habito {
  id: number
  usuario_id: number
  nombre: string
  descripcion: string
  frecuencia: string
  color: string
  creado_en: string
}

interface RegistroHabito {
  id: number
  habito_id: number
  fecha: string
  completado: boolean
}

export const db = {
  usuarios: {
    crear: async (nombre: string, apellido: string, email: string, password: string): Promise<number> => {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .insert({
          nombre,
          apellido,
          email,
          password,
          creado_en: new Date().toISOString()
        })
        .select('id')
        .single()

      if (error) throw error
      return data.id
    },

    buscarPorEmail: async (email: string): Promise<Usuario | null> => {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .select('*')
        .eq('email', email)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data
    },

    buscarPorId: async (id: number): Promise<Omit<Usuario, 'password'> | null> => {
      const { data, error } = await supabaseAdmin
        .from('usuarios')
        .select('id, nombre, apellido, email, creado_en')
        .eq('id', id)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data
    }
  },

  habitos: {
    crear: async (usuario_id: number, nombre: string, descripcion: string, frecuencia: string, color: string): Promise<number> => {
      const { data, error } = await supabaseAdmin
        .from('habitos')
        .insert({
          usuario_id,
          nombre,
          descripcion: descripcion || '',
          frecuencia: frecuencia || 'diario',
          color: color || '#6366f1',
          creado_en: new Date().toISOString()
        })
        .select('id')
        .single()

      if (error) throw error
      return data.id
    },

    obtenerPorUsuario: async (usuario_id: number, fecha: string) => {
      const { data: habitos, error: habitosError } = await supabaseAdmin
        .from('habitos')
        .select('*')
        .eq('usuario_id', usuario_id)

      if (habitosError) throw habitosError

      const { data: registros, error: registrosError } = await supabaseAdmin
        .from('registros')
        .select('*')
        .eq('fecha', fecha)
        .in('habito_id', habitos?.map(h => h.id) || [])

      if (registrosError) throw registrosError

      return (habitos || []).map(h => {
        const registro = (registros || []).find(r => r.habito_id === h.id)
        return {
          ...h,
          completado_hoy: registro ? (registro.completado ? 1 : 0) : 0
        }
      })
    },

    obtenerPorId: async (id: number, usuario_id: number): Promise<Habito | null> => {
      const { data, error } = await supabaseAdmin
        .from('habitos')
        .select('*')
        .eq('id', id)
        .eq('usuario_id', usuario_id)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data
    },

    actualizar: async (id: number, usuario_id: number, nombre: string, descripcion: string, frecuencia: string, color: string): Promise<boolean> => {
      const { error } = await supabaseAdmin
        .from('habitos')
        .update({ nombre, descripcion, frecuencia, color })
        .eq('id', id)
        .eq('usuario_id', usuario_id)

      if (error) throw error
      return true
    },

    eliminar: async (id: number, usuario_id: number): Promise<boolean> => {
      await supabaseAdmin
        .from('registros')
        .delete()
        .eq('habito_id', id)

      const { error } = await supabaseAdmin
        .from('habitos')
        .delete()
        .eq('id', id)
        .eq('usuario_id', usuario_id)

      if (error) throw error
      return true
    },

    marcarCompletado: async (habito_id: number, fecha: string, completado: boolean): Promise<void> => {
      const { data: existing } = await supabaseAdmin
        .from('registros')
        .select('id')
        .eq('habito_id', habito_id)
        .eq('fecha', fecha)
        .single()

      if (existing) {
        await supabaseAdmin
          .from('registros')
          .update({ completado })
          .eq('habito_id', habito_id)
          .eq('fecha', fecha)
      } else {
        await supabaseAdmin
          .from('registros')
          .insert({ habito_id, fecha, completado })
      }
    }
  }
}
