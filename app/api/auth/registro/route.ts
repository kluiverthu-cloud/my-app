import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, createToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { nombre, apellido, email, password } = await request.json()

    if (!nombre || !apellido || !email || !password) {
      return NextResponse.json(
        { error: 'Todos los campos son obligatorios' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres' },
        { status: 400 }
      )
    }

    const usuarioExistente = await db.usuarios.buscarPorEmail(email)
    if (usuarioExistente) {
      return NextResponse.json(
        { error: 'El email ya esta registrado' },
        { status: 400 }
      )
    }

    const hashedPassword = await hashPassword(password)
    const usuarioId = await db.usuarios.crear(nombre, apellido, email, hashedPassword)
    const token = await createToken({ id: usuarioId, email })

    return NextResponse.json({
      mensaje: 'Usuario creado exitosamente',
      token,
      usuario: { id: usuarioId, nombre, apellido, email }
    }, { status: 201 })

  } catch (error) {
    console.error('Error en registro:', error)
    return NextResponse.json(
      { error: 'Error al crear usuario' },
      { status: 500 }
    )
  }
}
