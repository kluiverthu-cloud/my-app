import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyToken } from '@/lib/auth'

async function getUsuarioId(request: NextRequest): Promise<number | null> {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  const token = authHeader.split(' ')[1]
  const payload = await verifyToken(token)
  return payload?.id || null
}

export async function GET(request: NextRequest) {
  try {
    const usuarioId = await getUsuarioId(request)
    if (!usuarioId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const fecha = new Date().toISOString().split('T')[0]
    const habitos = await db.habitos.obtenerPorUsuario(usuarioId, fecha)

    return NextResponse.json(habitos)
  } catch (error) {
    console.error('Error al obtener habitos:', error)
    return NextResponse.json({ error: 'Error al obtener habitos' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuarioId = await getUsuarioId(request)
    if (!usuarioId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { nombre, descripcion, frecuencia, color } = await request.json()

    if (!nombre) {
      return NextResponse.json(
        { error: 'El nombre del habito es obligatorio' },
        { status: 400 }
      )
    }

    const habitoId = await db.habitos.crear(usuarioId, nombre, descripcion, frecuencia, color)
    const habito = await db.habitos.obtenerPorId(habitoId, usuarioId)

    return NextResponse.json({
      mensaje: 'Habito creado exitosamente',
      habito
    }, { status: 201 })

  } catch (error) {
    console.error('Error al crear habito:', error)
    return NextResponse.json({ error: 'Error al crear habito' }, { status: 500 })
  }
}
