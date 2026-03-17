import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from '@/lib/LanguageContext'
import { CartProvider } from '@/lib/CartContext'
import { AuthProvider } from '@/lib/AuthContext'
import CookieBanner from '@/components/layout/CookieBanner'

export const metadata: Metadata = {
  title: 'Les Bambinettes — Mode bébé premium',
  description: 'Catalogue de mode premium pour bébés et enfants.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body>
        <LanguageProvider>
          <AuthProvider><CartProvider>
            {children}
          </CartProvider><CookieBanner /></AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}