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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const usuarioId = await getUsuarioId(request)
    if (!usuarioId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const habito = await db.habitos.obtenerPorId(parseInt(id), usuarioId)

    if (!habito) {
      return NextResponse.json({ error: 'Habito no encontrado' }, { status: 404 })
    }

    return NextResponse.json(habito)
  } catch (error) {
    console.error('Error al obtener habito:', error)
    return NextResponse.json({ error: 'Error al obtener habito' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const usuarioId = await getUsuarioId(request)
    if (!usuarioId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const habitoId = parseInt(id)
    const habitoExistente = await db.habitos.obtenerPorId(habitoId, usuarioId)

    if (!habitoExistente) {
      return NextResponse.json({ error: 'Habito no encontrado' }, { status: 404 })
    }

    const { nombre, descripcion, frecuencia, color } = await request.json()

    await db.habitos.actualizar(
      habitoId,
      usuarioId,
      nombre || habitoExistente.nombre,
      descripcion ?? habitoExistente.descripcion,
      frecuencia || habitoExistente.frecuencia,
      color || habitoExistente.color
    )

    const habitoActualizado = await db.habitos.obtenerPorId(habitoId, usuarioId)

    return NextResponse.json({
      mensaje: 'Habito actualizado exitosamente',
      habito: habitoActualizado
    })
  } catch (error) {
    console.error('Error al actualizar habito:', error)
    return NextResponse.json({ error: 'Error al actualizar habito' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const usuarioId = await getUsuarioId(request)
    if (!usuarioId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const habitoId = parseInt(id)
    const habito = await db.habitos.obtenerPorId(habitoId, usuarioId)

    if (!habito) {
      return NextResponse.json({ error: 'Habito no encontrado' }, { status: 404 })
    }

    await db.habitos.eliminar(habitoId, usuarioId)

    return NextResponse.json({ mensaje: 'Habito eliminado exitosamente' })
  } catch (error) {
    console.error('Error al eliminar habito:', error)
    return NextResponse.json({ error: 'Error al eliminar habito' }, { status: 500 })
  }
}
