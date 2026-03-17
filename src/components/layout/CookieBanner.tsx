'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/LanguageContext'
import { X } from 'lucide-react'

export default function CookieBanner() {
  const { locale } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent')
    if (!consent) setVisible(true)
  }, [])

  const accepter = () => {
    localStorage.setItem('cookie_consent', 'accepted')
    setVisible(false)
  }

  const refuser = () => {
    localStorage.setItem('cookie_consent', 'refused')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-black text-white px-6 py-4 shadow-lg">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-4">
        <p className="text-xs text-gray-300 flex-1 leading-relaxed">
          {locale === 'fr'
            ? 'Nous utilisons des cookies pour améliorer votre expérience et traiter vos commandes. En continuant, vous acceptez notre '
            : 'We use cookies to improve your experience and process your orders. By continuing, you accept our '}
          <Link href="/conditions" className="underline hover:text-white">
            {locale === 'fr' ? 'politique de confidentialité' : 'privacy policy'}
          </Link>.
        </p>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={refuser}
            className="text-xs text-gray-400 hover:text-white tracking-widest uppercase underline">
            {locale === 'fr' ? 'Refuser' : 'Decline'}
          </button>
          <button onClick={accepter}
            className="bg-white text-black text-xs tracking-widest uppercase px-5 py-2 hover:bg-gray-100">
            {locale === 'fr' ? 'Accepter' : 'Accept'}
          </button>
          <button onClick={refuser} className="text-gray-500 hover:text-white">
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
