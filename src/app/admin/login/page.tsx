'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [mot_de_passe, setMotDePasse] = useState('')
  const [pin, setPin] = useState('')
  const [erreur, setErreur] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const login = async () => {
    if (!mot_de_passe) { setErreur('Entrez le mot de passe'); return }
    if (!pin) { setErreur('Entrez le code PIN'); return }
    if (pin.length !== 6) { setErreur('Le code PIN doit contenir 6 chiffres'); return }
    setLoading(true)
    setErreur('')
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: mot_de_passe, pin }),
    })
    const data = await res.json()
    if (data.success) {
      router.push('/admin')
    } else {
      setErreur(data.error || 'Identifiants incorrects')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-white font-bold tracking-widest uppercase text-lg">Les Bambinettes</h1>
          <p className="text-gray-400 text-xs mt-2 tracking-widest uppercase">Administration</p>
        </div>
        <div className="bg-white p-8">
          <h2 className="font-bold tracking-widest uppercase text-sm mb-6">Connexion Admin</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Mot de passe</label>
              <input
                type="password"
                value={mot_de_passe}
                onChange={e => setMotDePasse(e.target.value)}
                className="w-full border border-gray-200 px-3 py-2.5 text-sm focus:border-black outline-none"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Code PIN (6 chiffres)</label>
              <input
                type="password"
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                onKeyDown={e => e.key === 'Enter' && login()}
                className="w-full border border-gray-200 px-3 py-2.5 text-sm focus:border-black outline-none tracking-widest"
                placeholder="••••••"
                maxLength={6}
                inputMode="numeric"
              />
            </div>
            {erreur && <p className="text-red-500 text-xs">{erreur}</p>}
            <button onClick={login} disabled={loading}
              className="bg-black text-white text-xs tracking-widest uppercase py-3 hover:bg-gray-800 disabled:opacity-50 mt-2">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
