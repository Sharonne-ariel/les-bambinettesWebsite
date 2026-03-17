'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Package, ShoppingBag, CreditCard, Users, LogOut, Home, Plus, Trash2, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminLivreurs() {
  const [livreurs, setLivreurs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showMdp, setShowMdp] = useState<string | null>(null)
  const [form, setForm] = useState({ nom: '', telephone: '', mot_de_passe: '' })
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => { charger() }, [])

  const charger = async () => {
    const { data } = await supabase.from('livreurs').select('*').order('created_at', { ascending: false })
    setLivreurs(data || [])
    setLoading(false)
  }

  const ajouter = async () => {
    if (!form.nom || !form.telephone || !form.mot_de_passe) return
    setSaving(true)
    await supabase.from('livreurs').insert([form])
    setForm({ nom: '', telephone: '', mot_de_passe: '' })
    setShowForm(false)
    await charger()
    setSaving(false)
  }

  const toggleActif = async (id: string, actif: boolean) => {
    await supabase.from('livreurs').update({ actif: !actif }).eq('id', id)
    await charger()
  }

  const supprimer = async (id: string) => {
    if (!confirm('Supprimer ce livreur ?')) return
    await supabase.from('livreurs').delete().eq('id', id)
    await charger()
  }

  const deconnecter = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-black text-white">
        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-widest uppercase text-sm">Les Bambinettes</span>
            <span className="text-gray-600 text-xs">— Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/" target="_blank" className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white tracking-widest uppercase">
              <Home size={14} /> Voir le site
            </a>
            <button onClick={deconnecter} className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 tracking-widest uppercase">
              <LogOut size={14} /> Déconnexion
            </button>
          </div>
        </div>
        <div className="px-6 py-3 flex items-center gap-1 overflow-x-auto">
          {[
            { href: '/admin', label: 'Commandes', icon: Package },
            { href: '/admin/produits', label: 'Produits', icon: ShoppingBag },
            { href: '/admin/paiements', label: 'Paiements', icon: CreditCard },
            { href: '/admin/livreurs', label: 'Livreurs', icon: Users },
          ].map(nav => (
            <Link key={nav.href} href={nav.href}
              className={`flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-2 transition-colors ${nav.href === '/admin/livreurs' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <nav.icon size={14} /> {nav.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-bold tracking-widest uppercase">Gestion des livreurs</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-black text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-gray-800">
            <Plus size={14} /> Ajouter
          </button>
        </div>

        {/* FORMULAIRE */}
        {showForm && (
          <div className="bg-white border border-gray-100 p-6 mb-6">
            <h2 className="font-bold text-sm tracking-widest uppercase mb-4">Nouveau livreur</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {[
                { key: 'nom', label: 'Nom', placeholder: 'David' },
                { key: 'telephone', label: 'Téléphone', placeholder: '+243 XXX XXX XXX' },
                { key: 'mot_de_passe', label: 'Mot de passe', placeholder: 'livreur2025' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">{f.label}</label>
                  <input type="text" value={form[f.key as keyof typeof form]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={ajouter} disabled={saving}
                className="bg-black text-white text-xs tracking-widest uppercase px-6 py-2.5 hover:bg-gray-800 disabled:opacity-50">
                {saving ? 'Ajout...' : 'Ajouter'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="border border-gray-200 text-xs tracking-widest uppercase px-6 py-2.5 hover:border-black">
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* LISTE */}
        <div className="bg-white border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Chargement...</div>
          ) : livreurs.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Aucun livreur</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Nom</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Téléphone</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Mot de passe</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Statut</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {livreurs.map(livreur => (
                  <tr key={livreur.id} className="border-b border-gray-50">
                    <td className="px-4 py-3 font-medium text-sm">{livreur.nom}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{livreur.telephone}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono">
                          {showMdp === livreur.id ? livreur.mot_de_passe : '••••••••'}
                        </span>
                        <button onClick={() => setShowMdp(showMdp === livreur.id ? null : livreur.id)}
                          className="text-gray-400 hover:text-black">
                          {showMdp === livreur.id ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActif(livreur.id, livreur.actif)}
                        className={`text-xs px-2 py-1 rounded-full cursor-pointer ${livreur.actif ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        {livreur.actif ? 'Actif' : 'Inactif'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => supprimer(livreur.id)} className="text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-6 bg-gray-100 border border-gray-200 p-4 text-sm">
          <p className="font-medium mb-1">🚚 Portail livreur</p>
          <p className="text-gray-500 text-xs mb-2">Les livreurs se connectent sur cette URL avec leur téléphone et mot de passe :</p>
          <code className="text-xs bg-white px-3 py-1 border border-gray-200">
            {typeof window !== 'undefined' ? window.location.origin : ''}/livreur
          </code>
        </div>
      </div>
    </div>
  )
}
