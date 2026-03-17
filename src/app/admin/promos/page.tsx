'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Package, ShoppingBag, CreditCard, Users, TruckIcon, Tag, LogOut, Home, Plus, Trash2, Mail } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminPromos() {
  const [promos, setPromos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [promoModal, setPromoModal] = useState<any>(null)
  const [promoEmail, setPromoEmail] = useState('')
  const [promoNom, setPromoNom] = useState('')
  const [promoMessage, setPromoMessage] = useState('')
  const [promoSending, setPromoSending] = useState(false)
  const [promoSent, setPromoSent] = useState(false)
  const [form, setForm] = useState({
    code: '', type: 'pourcentage', valeur: '', min_commande: '0',
    usage_max: '', date_expiration: '', actif: true
  })
  const router = useRouter()

  useEffect(() => { charger() }, [])

  const charger = async () => {
    const { data } = await supabase.from('codes_promo').select('*').order('created_at', { ascending: false })
    setPromos(data || [])
    setLoading(false)
  }

  const ajouter = async () => {
    if (!form.code || !form.valeur) return
    setSaving(true)
    await supabase.from('codes_promo').insert([{
      code: form.code.toUpperCase().trim(),
      type: form.type,
      valeur: parseFloat(form.valeur),
      min_commande: parseFloat(form.min_commande) || 0,
      usage_max: form.usage_max ? parseInt(form.usage_max) : null,
      date_expiration: form.date_expiration || null,
      actif: form.actif,
    }])
    setForm({ code: '', type: 'pourcentage', valeur: '', min_commande: '0', usage_max: '', date_expiration: '', actif: true })
    setShowForm(false)
    await charger()
    setSaving(false)
  }

  const toggleActif = async (id: string, actif: boolean) => {
    await supabase.from('codes_promo').update({ actif: !actif }).eq('id', id)
    await charger()
  }

  const supprimer = async (id: string) => {
    if (!confirm('Supprimer ce code promo ?')) return
    await supabase.from('codes_promo').delete().eq('id', id)
    await charger()
  }

  const envoyerPromo = async () => {
    if (!promoEmail || !promoModal) return
    setPromoSending(true)
    await fetch('/api/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'code_promo',
        client_email: promoEmail,
        client_nom: promoNom || 'client',
        promo: { ...promoModal, message: promoMessage }
      })
    })
    await supabase.from('codes_promo').update({ usage_count: promoModal.usage_count + 1 }).eq('id', promoModal.id)
    setPromoSending(false)
    setPromoSent(true)
    await charger()
    setTimeout(() => {
      setPromoSent(false)
      setPromoModal(null)
      setPromoEmail('')
      setPromoNom('')
      setPromoMessage('')
    }, 2000)
  }

  const deconnecter = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const navLinks = [
    { href: '/admin', label: 'Commandes', icon: Package },
    { href: '/admin/produits', label: 'Produits', icon: ShoppingBag },
    { href: '/admin/paiements', label: 'Paiements', icon: CreditCard },
    { href: '/admin/livreurs', label: 'Livreurs', icon: Users },
    { href: '/admin/livraisons', label: 'Livraisons', icon: TruckIcon },
    { href: '/admin/promos', label: 'Promos', icon: Tag },
  ]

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
          {navLinks.map(nav => (
            <Link key={nav.href} href={nav.href}
              className={`flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-2 transition-colors whitespace-nowrap ${nav.href === '/admin/promos' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <nav.icon size={14} /> {nav.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-bold tracking-widest uppercase">Codes promo</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-black text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-gray-800">
            <Plus size={14} /> Créer un code
          </button>
        </div>

        {showForm && (
          <div className="bg-white border border-gray-100 p-6 mb-6">
            <h2 className="font-bold text-sm tracking-widest uppercase mb-4">Nouveau code promo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Code *</label>
                <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="BIENVENUE10" className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none uppercase" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Type *</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                  <option value="pourcentage">Pourcentage (%)</option>
                  <option value="fixe">Montant fixe (USD)</option>
                </select>
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">
                  Valeur * {form.type === 'pourcentage' ? '(%)' : '(USD)'}
                </label>
                <input type="number" value={form.valeur} onChange={e => setForm({ ...form, valeur: e.target.value })}
                  placeholder={form.type === 'pourcentage' ? '10' : '5'}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Commande minimum (USD)</label>
                <input type="number" value={form.min_commande} onChange={e => setForm({ ...form, min_commande: e.target.value })}
                  placeholder="0" className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Limite d'utilisation</label>
                <input type="number" value={form.usage_max} onChange={e => setForm({ ...form, usage_max: e.target.value })}
                  placeholder="Illimité" className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Date d'expiration</label>
                <input type="date" value={form.date_expiration} onChange={e => setForm({ ...form, date_expiration: e.target.value })}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={ajouter} disabled={saving || !form.code || !form.valeur}
                className="bg-black text-white text-xs tracking-widest uppercase px-6 py-2.5 hover:bg-gray-800 disabled:opacity-50">
                {saving ? 'Création...' : 'Créer le code'}
              </button>
              <button onClick={() => setShowForm(false)}
                className="border border-gray-200 text-xs tracking-widest uppercase px-6 py-2.5 hover:border-black">
                Annuler
              </button>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Chargement...</div>
          ) : promos.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Aucun code promo</div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Code</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Réduction</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden md:table-cell">Min.</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden md:table-cell">Utilisations</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden md:table-cell">Expiration</th>
                  <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Statut</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {promos.map(promo => (
                  <tr key={promo.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-sm">{promo.code}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-green-600">
                        {promo.type === 'pourcentage' ? `−${promo.valeur}%` : `−${promo.valeur} USD`}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-gray-500">{promo.min_commande > 0 ? `${promo.min_commande} USD` : '—'}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-gray-500">{promo.usage_count}/{promo.usage_max || '∞'}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-gray-500">
                        {promo.date_expiration ? new Date(promo.date_expiration).toLocaleDateString('fr-FR') : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActif(promo.id, promo.actif)}
                        className={`text-xs px-2 py-1 rounded-full cursor-pointer ${promo.actif ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        {promo.actif ? 'Actif' : 'Inactif'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setPromoModal(promo); setPromoSent(false) }}
                          className="text-gray-400 hover:text-blue-500" title="Envoyer par email">
                          <Mail size={14} />
                        </button>
                        <button onClick={() => supprimer(promo.id)} className="text-gray-300 hover:text-red-500">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {promoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-6">
          <div className="bg-white w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold tracking-widest uppercase text-sm">Envoyer le code</h3>
              <button onClick={() => setPromoModal(null)} className="text-gray-400 hover:text-black text-lg">✕</button>
            </div>
            <div className="bg-black text-white px-4 py-3 text-center mb-4">
              <p className="font-mono font-bold text-xl tracking-widest">{promoModal.code}</p>
              <p className="text-xs text-gray-400 mt-1">
                {promoModal.type === 'pourcentage' ? `${promoModal.valeur}% de réduction` : `${promoModal.valeur} USD de réduction`}
              </p>
            </div>
            <div className="flex flex-col gap-3 mb-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Nom du client</label>
                <input type="text" value={promoNom} onChange={e => setPromoNom(e.target.value)}
                  placeholder="Sharon" className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Email du client *</label>
                <input type="email" value={promoEmail} onChange={e => setPromoEmail(e.target.value)}
                  placeholder="client@email.com" className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Message personnalisé</label>
                <textarea value={promoMessage} onChange={e => setPromoMessage(e.target.value)}
                  rows={3} placeholder="Merci pour votre fidélité !"
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none resize-none" />
              </div>
            </div>
            <button onClick={envoyerPromo} disabled={promoSending || !promoEmail}
              className="w-full bg-black text-white text-xs tracking-widest uppercase py-3 hover:bg-gray-800 disabled:opacity-50">
              {promoSent ? '✓ Envoyé !' : promoSending ? 'Envoi...' : 'Envoyer par email'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
