import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Habits App',
  description: 'Aplicacion para seguimiento de habitos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="bg-gray-900 text-white min-h-screen">
        {children}
      </body>
    </html>
  )
}
