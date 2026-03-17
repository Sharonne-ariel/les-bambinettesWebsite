'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Package, Clock, CheckCircle, TruckIcon, Eye, ShoppingBag, CreditCard, LogOut, Home, Users, Tag } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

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

export default function AdminDashboard() {
  const [commandes, setCommandes] = useState<any[]>([])
  const [livreurs, setLivreurs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre] = useState('tous')
  const [commandeSelectionnee, setCommandeSelectionnee] = useState<any>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [montantInput, setMontantInput] = useState('')
  const [livreurSelectionne, setLivreurSelectionne] = useState('')
  const router = useRouter()

  useEffect(() => { chargerTout() }, [])

  const chargerTout = async () => {
    setLoading(true)
    const [{ data: cmd }, { data: liv }] = await Promise.all([
      supabase.from('commandes').select('*').order('created_at', { ascending: false }),
      supabase.from('livreurs').select('*').eq('actif', true),
    ])
    setCommandes(cmd || [])
    setLivreurs(liv || [])
    setLoading(false)
  }

  const selectionnerCommande = (commande: any) => {
    setCommandeSelectionnee(commande)
    setMontantInput(commande.montant?.toString() || '')
    setLivreurSelectionne(commande.livreur_id || '')
  }

  const changerStatut = async (id: string, statut: string) => {
    setActionLoading(true)
    const updates: any = { statut, updated_at: new Date().toISOString() }
    if (montantInput) updates.montant = parseFloat(montantInput)
    if (statut === 'en_livraison' && livreurSelectionne) updates.livreur_id = livreurSelectionne
    await supabase.from('commandes').update(updates).eq('id', id)
    const cmdMaj = commandes.find((c: any) => c.id === id)
    if (cmdMaj && ["paiement_verifie","en_preparation","en_livraison","livre","refuse"].includes(statut)) {
      fetch("/api/emails", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: statut, commande: { ...cmdMaj, ...updates } }) })
    }
    await chargerTout()
    setCommandeSelectionnee((prev: any) => ({ ...prev, statut, ...updates }))
    setActionLoading(false)
  }

  const sauvegarderMontant = async () => {
    if (!commandeSelectionnee || !montantInput) return
    setActionLoading(true)
    await supabase.from('commandes')
      .update({ montant: parseFloat(montantInput), updated_at: new Date().toISOString() })
      .eq('id', commandeSelectionnee.id)
    await chargerTout()
    setActionLoading(false)
  }

  const deconnecter = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const commandesFiltrees = filtre === 'tous' ? commandes : commandes.filter(c => c.statut === filtre)

  const stats = {
    total: commandes.length,
    attente: commandes.filter(c => c.statut === 'en_attente_paiement').length,
    verifie: commandes.filter(c => c.statut === 'paiement_verifie').length,
    livre: commandes.filter(c => c.statut === 'livre').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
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
            { href: '/admin', label: 'Commandes', icon: Package, active: true },
            { href: '/admin/produits', label: 'Produits', icon: ShoppingBag, active: false },
            { href: '/admin/paiements', label: 'Paiements', icon: CreditCard, active: false },
            { href: "/admin/livreurs", label: "Livreurs", icon: Users, active: false },
            { href: "/admin/livraisons", label: "Livraisons", icon: TruckIcon, active: false },
            { href: "/admin/promos", label: "Promos", icon: Tag, active: false },
          ].map(nav => (
            <Link key={nav.href} href={nav.href}
              className={`flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-2 transition-colors ${nav.active ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <nav.icon size={14} /> {nav.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: Package, color: 'bg-white' },
            { label: 'En attente', value: stats.attente, icon: Clock, color: 'bg-yellow-50' },
            { label: 'Vérifiés', value: stats.verifie, icon: CheckCircle, color: 'bg-blue-50' },
            { label: 'Livrés', value: stats.livre, icon: TruckIcon, color: 'bg-green-50' },
          ].map(stat => (
            <div key={stat.label} className={`${stat.color} border border-gray-100 p-4`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500 tracking-widest uppercase">{stat.label}</span>
                <stat.icon size={16} className="text-gray-400" />
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-6">
          {/* LISTE */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-4">
              {[
                { id: 'tous', label: 'Toutes' },
                { id: 'en_attente_paiement', label: 'En attente' },
                { id: 'paiement_verifie', label: 'Vérifiés' },
                { id: 'en_preparation', label: 'En préparation' },
                { id: 'en_livraison', label: 'En livraison' },
                { id: 'livre', label: 'Livrés' },
              ].map(f => (
                <button key={f.id} onClick={() => setFiltre(f.id)}
                  className={`text-xs px-3 py-1.5 tracking-widest uppercase border transition-colors ${filtre === f.id ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'}`}>
                  {f.label}
                </button>
              ))}
            </div>

            <div className="bg-white border border-gray-100 overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-gray-400">Chargement...</div>
              ) : commandesFiltrees.length === 0 ? (
                <div className="p-12 text-center text-gray-400">Aucune commande</div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Commande</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Client</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden md:table-cell">Produit</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden lg:table-cell">Montant</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Statut</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {commandesFiltrees.map(commande => (
                      <tr key={commande.id}
                        onClick={() => selectionnerCommande(commande)}
                        className={`border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${commandeSelectionnee?.id === commande.id ? 'bg-gray-50' : ''}`}>
                        <td className="px-4 py-3">
                          <p className="text-sm font-mono font-medium">{commande.numero_commande}</p>
                          <p className="text-xs text-gray-400">{new Date(commande.created_at).toLocaleDateString('fr-FR')}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium">{commande.client_nom}</p>
                          <p className="text-xs text-gray-400">{commande.client_telephone}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-sm truncate max-w-32">{commande.produit_nom}</p>
                          <p className="text-xs text-gray-400">{commande.taille} · {commande.couleur}</p>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <p className="text-sm font-medium">{commande.montant ? `${commande.montant} USD` : <span className="text-gray-300">—</span>}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${STATUTS[commande.statut]?.color || 'bg-gray-100'}`}>
                            {STATUTS[commande.statut]?.label || commande.statut}
                          </span>
                        </td>
                        <td className="px-4 py-3"><Eye size={14} className="text-gray-400" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* DETAIL */}
          {commandeSelectionnee && (
            <div className="w-80 flex-shrink-0 bg-white border border-gray-100 p-6 h-fit sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-sm tracking-widest uppercase">Détail</h2>
                <button onClick={() => setCommandeSelectionnee(null)} className="text-gray-400 hover:text-black text-lg">✕</button>
              </div>

              <p className="font-mono text-sm font-bold mb-4">{commandeSelectionnee.numero_commande}</p>

              <div className="flex flex-col gap-4 text-sm mb-6">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Client</p>
                  <p className="font-medium">{commandeSelectionnee.client_nom}</p>
                  <p className="text-gray-500 text-xs">{commandeSelectionnee.client_email}</p>
                  <p className="text-gray-500 text-xs">{commandeSelectionnee.client_telephone}</p>
                  {commandeSelectionnee.client_adresse && <p className="text-gray-500 text-xs">{commandeSelectionnee.client_adresse}, {commandeSelectionnee.client_ville}</p>}
                </div>

                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Produit</p>
                  <p className="font-medium">{commandeSelectionnee.produit_nom}</p>
                  <p className="text-gray-500 text-xs">{commandeSelectionnee.taille} · {commandeSelectionnee.couleur} · Qté: {commandeSelectionnee.quantite}</p>
                </div>

                {/* MONTANT */}
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Montant total</p>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={montantInput}
                      onChange={e => setMontantInput(e.target.value)}
                      placeholder="0.00"
                      className="flex-1 border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none"
                    />
                    <span className="flex items-center text-xs text-gray-400">USD</span>
                    <button onClick={sauvegarderMontant} disabled={actionLoading}
                      className="bg-black text-white text-xs px-3 py-2 hover:bg-gray-800 disabled:opacity-50">
                      ✓
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Paiement</p>
                  <p className="capitalize text-xs">{commandeSelectionnee.methode_paiement?.replace(/_/g, ' ')}</p>
                </div>

                {commandeSelectionnee.recu_url && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reçu</p>
                    <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/recus/${commandeSelectionnee.recu_url}`}
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs text-blue-600 underline">Voir le reçu →</a>
                  </div>
                )}

                {/* LIVREUR */}
                {(commandeSelectionnee.statut === 'en_preparation' || commandeSelectionnee.statut === 'en_livraison') && (
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Assigner un livreur</p>
                    <select value={livreurSelectionne} onChange={e => setLivreurSelectionne(e.target.value)}
                      className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                      <option value="">Choisir un livreur</option>
                      {livreurs.map(liv => (
                        <option key={liv.id} value={liv.id}>{liv.nom} — {liv.telephone}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col gap-2">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Actions</p>
                {commandeSelectionnee.statut === 'en_attente_paiement' && (<>
                  <button onClick={() => changerStatut(commandeSelectionnee.id, 'paiement_verifie')} disabled={actionLoading}
                    className="flex items-center justify-center gap-2 bg-blue-500 text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-blue-600 disabled:opacity-50">
                    <CheckCircle size={14} /> Approuver le paiement
                  </button>
                  <button onClick={() => changerStatut(commandeSelectionnee.id, 'refuse')} disabled={actionLoading}
                    className="flex items-center justify-center gap-2 bg-red-500 text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-red-600 disabled:opacity-50">
                    ✕ Refuser
                  </button>
                </>)}
                {commandeSelectionnee.statut === 'paiement_verifie' && (
                  <button onClick={() => changerStatut(commandeSelectionnee.id, 'en_preparation')} disabled={actionLoading}
                    className="flex items-center justify-center gap-2 bg-purple-500 text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-purple-600 disabled:opacity-50">
                    <Package size={14} /> Mettre en préparation
                  </button>
                )}
                {commandeSelectionnee.statut === 'en_preparation' && (
                  <button onClick={() => changerStatut(commandeSelectionnee.id, 'en_livraison')} disabled={actionLoading}
                    className="flex items-center justify-center gap-2 bg-orange-500 text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-orange-600 disabled:opacity-50">
                    <TruckIcon size={14} /> Envoyer en livraison
                  </button>
                )}
                {commandeSelectionnee.statut === 'en_livraison' && (
                  <button onClick={() => changerStatut(commandeSelectionnee.id, 'livre')} disabled={actionLoading}
                    className="flex items-center justify-center gap-2 bg-green-500 text-white text-xs tracking-widest uppercase px-4 py-2.5 hover:bg-green-600 disabled:opacity-50">
                    <CheckCircle size={14} /> Marquer comme livré
                  </button>
                )}
                {(commandeSelectionnee.statut === 'livre' || commandeSelectionnee.statut === 'refuse') && (
                  <p className="text-xs text-gray-400 text-center py-2">Commande terminée</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
