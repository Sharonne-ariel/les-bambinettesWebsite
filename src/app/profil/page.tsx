'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/lib/AuthContext'
import { useLanguage } from '@/lib/LanguageContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { Package, User, LogOut, Edit, Check } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const STATUTS: Record<string, { label: string; color: string }> = {
  en_attente_paiement: { label: 'En attente paiement', color: 'bg-yellow-100 text-yellow-800' },
  paiement_verifie: { label: 'Paiement vérifié', color: 'bg-blue-100 text-blue-800' },
  en_preparation: { label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
  en_livraison: { label: 'En livraison', color: 'bg-orange-100 text-orange-800' },
  livre: { label: 'Livré', color: 'bg-green-100 text-green-800' },
  refuse: { label: 'Refusé', color: 'bg-red-100 text-red-800' },
}

export default function Profil() {
  const { user, loading, signOut, updateProfil } = useAuth()
  const { locale } = useLanguage()
  const router = useRouter()
  const [commandes, setCommandes] = useState<any[]>([])
  const [onglet, setOnglet] = useState<'commandes' | 'profil'>('commandes')
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({ nom: '', telephone: '', adresse: '', ville: '' })

  useEffect(() => {
    if (!loading && !user) router.push('/compte')
  }, [user, loading])

  useEffect(() => {
    if (user) {
      setForm({ nom: user.nom || '', telephone: user.telephone || '', adresse: user.adresse || '', ville: user.ville || '' })
      chargerCommandes()
    }
  }, [user])

  const chargerCommandes = async () => {
    if (!user) return
    const { data } = await supabase
      .from('commandes')
      .select('*')
      .eq('client_email', user.email)
      .order('created_at', { ascending: false })
    setCommandes(data || [])
  }

  const sauvegarder = async () => {
    setSaving(true)
    await updateProfil(form)
    setSaving(false)
    setSaved(true)
    setEditMode(false)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
      </div>
      <Footer />
    </>
  )

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-black text-white py-12 px-6">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-xs tracking-[4px] uppercase text-gray-400 mb-1">Mon Compte</p>
              <h1 className="text-2xl font-bold">{user.nom || user.email}</h1>
              <p className="text-gray-400 text-sm mt-1">{user.email}</p>
            </div>
            <button onClick={handleSignOut}
              className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 tracking-widest uppercase">
              <LogOut size={14} />
              {locale === 'fr' ? 'Déconnexion' : 'Logout'}
            </button>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex gap-1 mb-8 border-b border-gray-200">
            {[
              { id: 'commandes', label: locale === 'fr' ? 'Mes commandes' : 'My orders', icon: Package },
              { id: 'profil', label: locale === 'fr' ? 'Mon profil' : 'My profile', icon: User },
            ].map(o => (
              <button key={o.id} onClick={() => setOnglet(o.id as any)}
                className={`flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-3 border-b-2 transition-colors ${onglet === o.id ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-black'}`}>
                <o.icon size={14} /> {o.label}
              </button>
            ))}
          </div>

          {onglet === 'commandes' && (
            <div>
              {commandes.length === 0 ? (
                <div className="text-center py-16">
                  <Package size={48} strokeWidth={1} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-400 mb-6">{locale === 'fr' ? 'Aucune commande pour le moment' : 'No orders yet'}</p>
                  <Link href="/catalogue" className="inline-block bg-black text-white text-sm tracking-widest uppercase px-8 py-3 hover:bg-gray-800">
                    {locale === 'fr' ? 'Voir le catalogue' : 'Browse catalogue'}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {commandes.map(commande => {
                    const statut = STATUTS[commande.statut] || STATUTS['en_attente_paiement']
                    return (
                      <div key={commande.id} className="bg-white border border-gray-100 p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-mono text-sm font-bold">{commande.numero_commande}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {new Date(commande.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${statut.color}`}>{statut.label}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">{commande.produit_nom}</p>
                            <p className="text-xs text-gray-400">{commande.taille} · {commande.couleur} · Qté: {commande.quantite}</p>
                          </div>
                          {commande.montant && <p className="text-sm font-bold">{commande.montant} USD</p>}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-50">
                          <Link href={`/suivi?numero=${commande.numero_commande}`}
                            className="text-xs text-gray-400 hover:text-black underline tracking-widest uppercase">
                            {locale === 'fr' ? 'Suivre la commande →' : 'Track order →'}
                          </Link>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {onglet === 'profil' && (
            <div className="max-w-lg">
              <div className="bg-white border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold tracking-widest uppercase text-sm">
                    {locale === 'fr' ? 'Mes informations' : 'My information'}
                  </h2>
                  {!editMode ? (
                    <button onClick={() => setEditMode(true)}
                      className="flex items-center gap-2 text-xs tracking-widest uppercase text-gray-400 hover:text-black">
                      <Edit size={14} /> {locale === 'fr' ? 'Modifier' : 'Edit'}
                    </button>
                  ) : (
                    <button onClick={sauvegarder} disabled={saving}
                      className="flex items-center gap-2 text-xs tracking-widest uppercase bg-black text-white px-3 py-1.5 disabled:opacity-50">
                      <Check size={14} /> {saving ? '...' : (locale === 'fr' ? 'Sauvegarder' : 'Save')}
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-4">
                  {[
                    { key: 'nom', label: locale === 'fr' ? 'Nom complet' : 'Full name', placeholder: 'Votre nom' },
                    { key: 'telephone', label: locale === 'fr' ? 'Téléphone' : 'Phone', placeholder: '+243 XXX XXX XXX' },
                    { key: 'adresse', label: locale === 'fr' ? 'Adresse' : 'Address', placeholder: 'Votre adresse' },
                    { key: 'ville', label: locale === 'fr' ? 'Ville' : 'City', placeholder: 'Votre ville' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">{field.label}</label>
                      {editMode ? (
                        <input type="text" value={form[field.key as keyof typeof form]}
                          onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                          className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none"
                          placeholder={field.placeholder} />
                      ) : (
                        <p className="text-sm py-3 border-b border-gray-50">
                          {form[field.key as keyof typeof form] || <span className="text-gray-300">—</span>}
                        </p>
                      )}
                    </div>
                  ))}
                  <div>
                    <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Email</label>
                    <p className="text-sm py-3 border-b border-gray-50 text-gray-500">{user.email}</p>
                  </div>
                </div>
                {saved && <p className="text-green-600 text-sm mt-4">✓ {locale === 'fr' ? 'Profil mis à jour' : 'Profile updated'}</p>}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
