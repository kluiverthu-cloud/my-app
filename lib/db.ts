import fs from 'fs'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'data.json')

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

interface Database {
  usuarios: Usuario[]
  habitos: Habito[]
  registros: RegistroHabito[]
}

const getDB = (): Database => {
  if (!fs.existsSync(DB_PATH)) {
    const initial: Database = { usuarios: [], habitos: [], registros: [] }
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  const data = fs.readFileSync(DB_PATH, 'utf-8')
  return JSON.parse(data)
}

const saveDB = (db: Database) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
}

export const db = {
  usuarios: {
    crear: (nombre: string, apellido: string, email: string, password: string): number => {
      const database = getDB()
      const id = database.usuarios.length > 0
        ? Math.max(...database.usuarios.map(u => u.id)) + 1
        : 1
      database.usuarios.push({
        id,
        nombre,
        apellido,
        email,
        password,
        creado_en: new Date().toISOString()
      })
      saveDB(database)
      return id
    },
    buscarPorEmail: (email: string): Usuario | undefined => {
      const database = getDB()
      return database.usuarios.find(u => u.email === email)
    },
    buscarPorId: (id: number): Omit<Usuario, 'password'> | undefined => {
      const database = getDB()
      const user = database.usuarios.find(u => u.id === id)
      if (!user) return undefined
      const { password, ...rest } = user
      return rest
    }
  },
  habitos: {
    crear: (usuario_id: number, nombre: string, descripcion: string, frecuencia: string, color: string): number => {
      const database = getDB()
      const id = database.habitos.length > 0
        ? Math.max(...database.habitos.map(h => h.id)) + 1
        : 1
      database.habitos.push({
        id,
        usuario_id,
        nombre,
        descripcion: descripcion || '',
        frecuencia: frecuencia || 'diario',
        color: color || '#6366f1',
        creado_en: new Date().toISOString()
      })
      saveDB(database)
      return id
    },
    obtenerPorUsuario: (usuario_id: number, fecha: string) => {
      const database = getDB()
      const habitos = database.habitos.filter(h => h.usuario_id === usuario_id)
      return habitos.map(h => {
        const registro = database.registros.find(
          r => r.habito_id === h.id && r.fecha === fecha
        )
        return {
          ...h,
          completado_hoy: registro ? (registro.completado ? 1 : 0) : 0
        }
      })
    },
    obtenerPorId: (id: number, usuario_id: number) => {
      const database = getDB()
      return database.habitos.find(h => h.id === id && h.usuario_id === usuario_id)
    },
    actualizar: (id: number, usuario_id: number, nombre: string, descripcion: string, frecuencia: string, color: string) => {
      const database = getDB()
      const index = database.habitos.findIndex(h => h.id === id && h.usuario_id === usuario_id)
      if (index !== -1) {
        database.habitos[index] = { ...database.habitos[index], nombre, descripcion, frecuencia, color }
        saveDB(database)
        return true
      }
      return false
    },
    eliminar: (id: number, usuario_id: number) => {
      const database = getDB()
      const index = database.habitos.findIndex(h => h.id === id && h.usuario_id === usuario_id)
      if (index !== -1) {
        database.habitos.splice(index, 1)
        database.registros = database.registros.filter(r => r.habito_id !== id)
        saveDB(database)
        return true
      }
      return false
    },
    marcarCompletado: (habito_id: number, fecha: string, completado: boolean) => {
      const database = getDB()
      const index = database.registros.findIndex(
        r => r.habito_id === habito_id && r.fecha === fecha
      )
      if (index !== -1) {
        database.registros[index].completado = completado
      } else {
        const id = database.registros.length > 0
          ? Math.max(...database.registros.map(r => r.id)) + 1
          : 1
        database.registros.push({ id, habito_id, fecha, completado })
      }
      saveDB(database)
    }
  }
}
