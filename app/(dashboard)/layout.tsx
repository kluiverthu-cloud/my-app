'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const [usuario, setUsuario] = useState<any>(null)

    useEffect(() => {
        const token = localStorage.getItem('token')
        const usuarioData = localStorage.getItem('usuario')

        if (!token) {
            router.push('/login')
            return
        }

        if (usuarioData) {
            setUsuario(JSON.parse(usuarioData))
        }
    }, [router])

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        router.push('/login')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
            <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold shadow-lg">
                            H
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                                Habits App
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {usuario && (
                            <span className="text-gray-300 hidden sm:block">
                                Hola, {usuario.nombre}
                            </span>
                        )}
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                            Cerrar Sesion
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    )
}
