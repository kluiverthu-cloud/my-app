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

export async function POST(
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

    const { fecha, completado } = await request.json()
    const fechaHoy = fecha || new Date().toISOString().split('T')[0]

    await db.habitos.marcarCompletado(habitoId, fechaHoy, completado !== false)

    return NextResponse.json({
      mensaje: completado !== false ? 'Habito marcado como completado' : 'Habito desmarcado',
      habito_id: habitoId,
      fecha: fechaHoy,
      completado: completado !== false
    })
  } catch (error) {
    console.error('Error al marcar habito:', error)
    return NextResponse.json({ error: 'Error al marcar habito' }, { status: 500 })
  }
}
