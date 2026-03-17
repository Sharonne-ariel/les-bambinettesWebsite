'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Check, Save } from 'lucide-react'
import Link from 'next/link'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminPaiements() {
  const [parametres, setParametres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { charger() }, [])

  const charger = async () => {
    const { data } = await supabase.from('parametres').select('*').order('cle')
    setParametres(data || [])
    setLoading(false)
  }

  const updateValeur = (cle: string, valeur: string) => {
    setParametres(prev => prev.map(p => p.cle === cle ? { ...p, valeur } : p))
  }

  const sauvegarder = async () => {
    setSaving(true)
    for (const param of parametres) {
      await supabase.from('parametres')
        .update({ valeur: param.valeur, updated_at: new Date().toISOString() })
        .eq('cle', param.cle)
    }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const groupes = [
    { titre: 'M-Pesa', cles: ['mpesa_numero', 'mpesa_nom'] },
    { titre: 'Airtel Money', cles: ['airtel_numero', 'airtel_nom'] },
    { titre: 'Orange Money', cles: ['orange_numero', 'orange_nom'] },
    { titre: 'Illico Cash', cles: ['illico_numero', 'illico_nom'] },
    { titre: 'Equity BCDC', cles: ['equity_numero', 'equity_nom'] },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-gray-400 hover:text-white text-sm tracking-widest uppercase">← Dashboard</Link>
          <span className="text-gray-600">|</span>
          <h1 className="text-lg font-bold tracking-widest uppercase">Méthodes de paiement</h1>
        </div>
        <button onClick={sauvegarder} disabled={saving}
          className="flex items-center gap-2 bg-white text-black text-xs tracking-widest uppercase px-4 py-2 hover:bg-gray-100 disabled:opacity-50">
          {saved ? <><Check size={14} /> Sauvegardé !</> : <><Save size={14} /> {saving ? 'Sauvegarde...' : 'Sauvegarder'}</>}
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : (
          <div className="flex flex-col gap-6">
            {groupes.map(groupe => (
              <div key={groupe.titre} className="bg-white border border-gray-100 p-6">
                <h2 className="font-bold tracking-widest uppercase text-sm mb-4">{groupe.titre}</h2>
                <div className="flex flex-col gap-3">
                  {groupe.cles.map(cle => {
                    const param = parametres.find(p => p.cle === cle)
                    if (!param) return null
                    return (
                      <div key={cle}>
                        <label className="text-xs tracking-widest uppercase text-gray-400 block mb-1">
                          {param.label}
                        </label>
                        <input
                          type="text"
                          value={param.valeur || ''}
                          onChange={e => updateValeur(cle, e.target.value)}
                          className="w-full border border-gray-200 px-4 py-2 text-sm focus:border-black outline-none transition-colors"
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}

            <button onClick={sauvegarder} disabled={saving}
              className="flex items-center justify-center gap-2 bg-black text-white text-sm tracking-widest uppercase py-4 hover:bg-gray-800 disabled:opacity-50">
              {saved ? <><Check size={16} /> Sauvegardé !</> : <><Save size={16} /> {saving ? 'Sauvegarde...' : 'Sauvegarder les modifications'}</>}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
