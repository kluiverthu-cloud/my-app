'use client'

import { useEffect, useState } from 'react'

interface Habito {
    id: number
    nombre: string
    descripcion: string
    frecuencia: string
    color: string
    completado_hoy: number
}

export default function DashboardPage() {
    const [habitos, setHabitos] = useState<Habito[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [nuevoHabito, setNuevoHabito] = useState({ nombre: '', descripcion: '', color: '#6366f1' })

    const fetchHabitos = async () => {
        const token = localStorage.getItem('token')
        try {
            const res = await fetch('/api/habitos', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            const data = await res.json()
            setHabitos(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Error:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchHabitos()
    }, [])

    const crearHabito = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = localStorage.getItem('token')
        try {
            const res = await fetch('/api/habitos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(nuevoHabito)
            })
            if (res.ok) {
                setShowModal(false)
                setNuevoHabito({ nombre: '', descripcion: '', color: '#6366f1' })
                fetchHabitos()
            }
        } catch (error) {
            console.error('Error:', error)
        }
    }

    const toggleCompletado = async (id: number, completadoActual: number) => {
        const token = localStorage.getItem('token')
        try {
            await fetch(`/api/habitos/${id}/completar`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ completado: !completadoActual })
            })
            fetchHabitos()
        } catch (error) {
            console.error('Error:', error)
        }
    }

    const eliminarHabito = async (id: number) => {
        const token = localStorage.getItem('token')
        try {
            await fetch(`/api/habitos/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            fetchHabitos()
        } catch (error) {
            console.error('Error:', error)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        )
    }

    const completados = habitos.filter(h => h.completado_hoy).length
    const porcentaje = habitos.length > 0 ? Math.round((completados / habitos.length) * 100) : 0

    return (
        <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Total Habitos</p>
                    <p className="text-3xl font-bold text-white mt-1">{habitos.length}</p>
                </div>
                <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Completados Hoy</p>
                    <p className="text-3xl font-bold text-green-400 mt-1">{completados}</p>
                </div>
                <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-gray-700">
                    <p className="text-gray-400 text-sm">Progreso</p>
                    <p className="text-3xl font-bold text-purple-400 mt-1">{porcentaje}%</p>
                </div>
            </div>

            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Mis Habitos</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-medium transition-all"
                >
                    + Nuevo Habito
                </button>
            </div>

            {/* Habits Grid */}
            {habitos.length === 0 ? (
                <div className="text-center py-12 bg-gray-800/30 rounded-xl border border-gray-700">
                    <p className="text-gray-400 text-lg">No tienes habitos aun</p>
                    <p className="text-gray-500 mt-2">Crea tu primer habito para comenzar</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {habitos.map((habito) => (
                        <div
                            key={habito.id}
                            className="bg-gray-800/50 backdrop-blur rounded-xl p-5 border border-gray-700 hover:border-gray-600 transition-all"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-4 h-4 rounded-full"
                                        style={{ backgroundColor: habito.color }}
                                    />
                                    <h3 className="font-semibold text-lg">{habito.nombre}</h3>
                                </div>
                                <button
                                    onClick={() => eliminarHabito(habito.id)}
                                    className="text-gray-500 hover:text-red-400 transition-colors"
                                >
                                    X
                                </button>
                            </div>
                            {habito.descripcion && (
                                <p className="text-gray-400 text-sm mt-2">{habito.descripcion}</p>
                            )}
                            <button
                                onClick={() => toggleCompletado(habito.id, habito.completado_hoy)}
                                className={`mt-4 w-full py-2 rounded-lg font-medium transition-all ${
                                    habito.completado_hoy
                                        ? 'bg-green-600 hover:bg-green-700'
                                        : 'bg-gray-700 hover:bg-gray-600'
                                }`}
                            >
                                {habito.completado_hoy ? 'Completado' : 'Marcar como hecho'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-700">
                        <h3 className="text-xl font-bold mb-4">Nuevo Habito</h3>
                        <form onSubmit={crearHabito} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Nombre</label>
                                <input
                                    type="text"
                                    value={nuevoHabito.nombre}
                                    onChange={(e) => setNuevoHabito({...nuevoHabito, nombre: e.target.value})}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="Ej: Hacer ejercicio"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Descripcion (opcional)</label>
                                <input
                                    type="text"
                                    value={nuevoHabito.descripcion}
                                    onChange={(e) => setNuevoHabito({...nuevoHabito, descripcion: e.target.value})}
                                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="Ej: 30 minutos de cardio"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Color</label>
                                <input
                                    type="color"
                                    value={nuevoHabito.color}
                                    onChange={(e) => setNuevoHabito({...nuevoHabito, color: e.target.value})}
                                    className="w-full h-10 rounded-lg cursor-pointer"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-medium transition-all"
                                >
                                    Crear
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
