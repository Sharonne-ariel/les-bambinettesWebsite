'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/AuthContext'
import { User } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useCart } from '@/lib/CartContext'
import { ShoppingBag } from 'lucide-react'

export default function Navbar() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const { t, locale, toggleLanguage } = useLanguage()
  const { totalItems } = useCart()

  const INSTAGRAM = "https://www.instagram.com/les_bambinettes?igsh=MWI3cWNzZ2themdhNw%3D%3D&utm_source=qr"
  const WHATSAPP = "https://wa.me/message/G5WRCXUP3CDYB1"

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

        {/* Logo — cliquable vers accueil */}
        <Link href="/" className="flex items-center">
          <img src="/images/logo.png" alt="Les Bambinettes" className="h-10 w-auto" />
        </Link>

        {/* Menu desktop */}
        <div className="hidden md:flex items-center gap-5">
          <Link href="/catalogue" className="text-sm tracking-widest uppercase hover:opacity-50 transition-opacity">
            {t.nav.catalogue}
          </Link>
          <Link href={user ? "/profil" : "/compte"} className="flex items-center gap-1.5 text-sm tracking-widest uppercase hover:opacity-50 transition-opacity">
            {user ? (locale === 'fr' ? "Mon compte" : "My account") : (locale === 'fr' ? "Se connecter" : "Login")}
          </Link>
          <Link href="/suivi" className="text-sm tracking-widest uppercase hover:opacity-50 transition-opacity">
            {locale === 'fr' ? 'Suivi' : 'Tracking'}
          </Link>
          <Link href="/contact" className="text-sm tracking-widest uppercase hover:opacity-50 transition-opacity">
            {t.nav.contact}
          </Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"
            className="hover:opacity-50 transition-opacity flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
            </svg>
          </a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer"
            className="hover:opacity-50 transition-opacity flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
            </svg>
          </a>
          <button onClick={toggleLanguage}
            className="text-sm tracking-widest uppercase border border-black px-3 py-1 hover:bg-black hover:text-white transition-colors">
            {locale === 'fr' ? 'EN' : 'FR'}
          </button>
          <Link href="/panier" className="relative">
            <ShoppingBag size={20} strokeWidth={1.5} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <Link href="/catalogue" className="bg-black text-white text-sm tracking-widest uppercase px-5 py-2 hover:bg-gray-800 transition-colors">
            {t.nav.commander}
          </Link>
        </div>

        {/* Mobile droite */}
        <div className="md:hidden flex items-center gap-3">
          <Link href="/panier" className="relative">
            <ShoppingBag size={20} strokeWidth={1.5} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <button onClick={toggleLanguage} className="text-xs tracking-widest uppercase border border-black px-2 py-1">
            {locale === 'fr' ? 'EN' : 'FR'}
          </button>
          <button className="flex flex-col gap-1.5" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-8 flex flex-col gap-6">
          <Link href="/" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {locale === 'fr' ? 'Accueil' : 'Home'}
          </Link>
          <Link href="/catalogue" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {t.nav.catalogue}
          </Link>
          <Link href={user ? "/profil" : "/compte"} className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {user ? (locale === 'fr' ? "Mon compte" : "My account") : (locale === 'fr' ? "Se connecter" : "Login")}
          </Link>
          <Link href="/suivi" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {locale === 'fr' ? 'Suivi commande' : 'Order tracking'}
          </Link>
          <Link href="/contact" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {t.nav.contact}
          </Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>Instagram</a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>WhatsApp</a>
          <Link href="/panier" className="text-sm tracking-widest uppercase" onClick={() => setMenuOpen(false)}>
            {locale === 'fr' ? 'Panier' : 'Cart'} {totalItems > 0 && `(${totalItems})`}
          </Link>
          <Link href="/catalogue" className="bg-black text-white text-sm tracking-widest uppercase px-6 py-3 text-center" onClick={() => setMenuOpen(false)}>
            {t.nav.commander}
          </Link>
        </div>
      )}
    </nav>
  )
}
