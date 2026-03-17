'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Package, ShoppingBag, CreditCard, Users, LogOut, Home, TruckIcon, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function AdminLivraisons() {
  const [commandes, setCommandes] = useState<any[]>([])
  const [livreurs, setLivreurs] = useState<any[]>([])
  const [rapports, setRapports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [onglet, setOnglet] = useState<'suivi' | 'rapport'>('suivi')
  const [livreurFiltre, setLivreurFiltre] = useState('tous')
  const router = useRouter()

  useEffect(() => { chargerTout() }, [])

  const chargerTout = async () => {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]
    const [{ data: cmd }, { data: liv }, { data: rap }] = await Promise.all([
      supabase.from('commandes').select('*').in('statut', ['en_livraison', 'livre', 'non_livre']).order('updated_at', { ascending: false }),
      supabase.from('livreurs').select('*').eq('actif', true),
      supabase.from('rapports_livreur').select('*, livreurs(nom)').eq('date', today),
    ])
    setCommandes(cmd || [])
    setLivreurs(liv || [])
    setRapports(rap || [])
    setLoading(false)
  }

  const reassigner = async (commandeId: string, livreurId: string) => {
    await supabase.from('commandes').update({ livreur_id: livreurId, statut: 'en_livraison', updated_at: new Date().toISOString() }).eq('id', commandeId)
    await chargerTout()
  }

  const deconnecter = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const commandesFiltrees = livreurFiltre === 'tous' ? commandes : commandes.filter(c => c.livreur_id === livreurFiltre)

  const statsParLivreur = livreurs.map(liv => ({
    ...liv,
    enCours: commandes.filter(c => c.livreur_id === liv.id && c.statut === 'en_livraison').length,
    livrees: commandes.filter(c => c.livreur_id === liv.id && c.statut === 'livre').length,
    nonLivrees: commandes.filter(c => c.livreur_id === liv.id && c.statut === 'non_livre').length,
    recettes: rapports.filter(r => r.livreur_id === liv.id && r.type === 'recette').reduce((acc, r) => acc + r.montant, 0),
    depenses: rapports.filter(r => r.livreur_id === liv.id && r.type === 'depense').reduce((acc, r) => acc + r.montant, 0),
  }))

  const navLinks = [
    { href: '/admin', label: 'Commandes', icon: Package },
    { href: '/admin/produits', label: 'Produits', icon: ShoppingBag },
    { href: '/admin/paiements', label: 'Paiements', icon: CreditCard },
    { href: '/admin/livreurs', label: 'Livreurs', icon: Users },
    { href: '/admin/livraisons', label: 'Livraisons', icon: TruckIcon },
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
              className={`flex items-center gap-2 text-xs tracking-widest uppercase px-4 py-2 transition-colors whitespace-nowrap ${nav.href === '/admin/livraisons' ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <nav.icon size={14} /> {nav.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* STATS PAR LIVREUR */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {statsParLivreur.map(liv => (
            <div key={liv.id} className="bg-white border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-bold">{liv.nom}</p>
                  <p className="text-xs text-gray-400">{liv.telephone}</p>
                </div>
                <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                  <TruckIcon size={18} className="text-white" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div>
                  <p className="text-lg font-bold text-orange-500">{liv.enCours}</p>
                  <p className="text-xs text-gray-400">En cours</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-500">{liv.livrees}</p>
                  <p className="text-xs text-gray-400">Livrées</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-red-500">{liv.nonLivrees}</p>
                  <p className="text-xs text-gray-400">Échecs</p>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-sm">
                <span className="text-green-600 font-medium">+{liv.recettes.toFixed(2)}</span>
                <span className="text-red-500">−{liv.depenses.toFixed(2)}</span>
                <span className="font-bold">{(liv.recettes - liv.depenses).toFixed(2)} USD</span>
              </div>
            </div>
          ))}
          {statsParLivreur.length === 0 && !loading && (
            <div className="col-span-3 text-center py-8 text-gray-400 bg-white border border-gray-100">
              Aucun livreur actif
            </div>
          )}
        </div>

        {/* ONGLETS */}
        <div className="flex gap-2 mb-4 border-b border-gray-200">
          {[
            { id: 'suivi', label: 'Suivi en temps réel' },
            { id: 'rapport', label: 'Rapport financier du jour' },
          ].map(o => (
            <button key={o.id} onClick={() => setOnglet(o.id as any)}
              className={`text-xs tracking-widest uppercase px-4 py-3 border-b-2 transition-colors ${onglet === o.id ? 'border-black text-black' : 'border-transparent text-gray-400'}`}>
              {o.label}
            </button>
          ))}
          <button onClick={chargerTout} className="ml-auto flex items-center gap-1.5 text-xs text-gray-400 hover:text-black px-3">
            <RefreshCw size={13} /> Actualiser
          </button>
        </div>

        {/* SUIVI */}
        {onglet === 'suivi' && (
          <>
            <div className="flex gap-2 mb-4 flex-wrap">
              <button onClick={() => setLivreurFiltre('tous')}
                className={`text-xs px-3 py-1.5 tracking-widest uppercase border transition-colors ${livreurFiltre === 'tous' ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'}`}>
                Tous
              </button>
              {livreurs.map(liv => (
                <button key={liv.id} onClick={() => setLivreurFiltre(liv.id)}
                  className={`text-xs px-3 py-1.5 tracking-widest uppercase border transition-colors ${livreurFiltre === liv.id ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'}`}>
                  {liv.nom}
                </button>
              ))}
            </div>

            <div className="bg-white border border-gray-100 overflow-x-auto">
              {loading ? (
                <div className="p-12 text-center text-gray-400">Chargement...</div>
              ) : commandesFiltrees.length === 0 ? (
                <div className="p-12 text-center text-gray-400">Aucune livraison en cours</div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Commande</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Client</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3 hidden md:table-cell">Adresse</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Montant</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Livreur</th>
                      <th className="text-left text-xs tracking-widest uppercase text-gray-400 px-4 py-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commandesFiltrees.map(commande => (
                      <tr key={commande.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <p className="text-xs font-mono font-bold">{commande.numero_commande}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {commande.notif_client_envoyee ? '📱 Notifié' : '⏳ Pas notifié'}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium">{commande.client_nom}</p>
                          <p className="text-xs text-gray-400">{commande.client_telephone}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <p className="text-xs text-gray-500">{commande.client_adresse || '—'}</p>
                          <p className="text-xs text-gray-400">{commande.client_ville || ''}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-bold">{commande.montant ? `${commande.montant} USD` : '—'}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select value={commande.livreur_id || ''}
                            onChange={e => reassigner(commande.id, e.target.value)}
                            className="text-xs border border-gray-200 px-2 py-1 focus:border-black outline-none">
                            <option value="">— Assigner</option>
                            {livreurs.map(l => (
                              <option key={l.id} value={l.id}>{l.nom}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                            commande.statut === 'livre' ? 'bg-green-100 text-green-700' :
                            commande.statut === 'non_livre' ? 'bg-red-100 text-red-700' :
                            'bg-orange-100 text-orange-700'
                          }`}>
                            {commande.statut === 'livre' ? '✓ Livré' :
                             commande.statut === 'non_livre' ? '✗ Non livré' : '🚚 En cours'}
                          </span>
                          {commande.raison_non_livraison && (
                            <p className="text-xs text-red-500 mt-1 max-w-32">{commande.raison_non_livraison}</p>
                          )}
                          {commande.heure_confirmation && (
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(commande.heure_confirmation).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* RAPPORT FINANCIER */}
        {onglet === 'rapport' && (
          <div className="flex flex-col gap-6">
            {livreurs.map(liv => {
              const rapportsLiv = rapports.filter(r => r.livreur_id === liv.id)
              const recettes = rapportsLiv.filter(r => r.type === 'recette').reduce((acc, r) => acc + r.montant, 0)
              const depenses = rapportsLiv.filter(r => r.type === 'depense').reduce((acc, r) => acc + r.montant, 0)
              return (
                <div key={liv.id} className="bg-white border border-gray-100">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="font-bold">{liv.nom}</p>
                      <p className="text-xs text-gray-400">{liv.telephone}</p>
                    </div>
                    <div className="flex gap-6 text-sm">
                      <span className="text-green-600 font-bold">+{recettes.toFixed(2)} USD</span>
                      <span className="text-red-500">−{depenses.toFixed(2)} USD</span>
                      <span className="font-bold border-l border-gray-200 pl-6">{(recettes - depenses).toFixed(2)} USD</span>
                    </div>
                  </div>
                  {rapportsLiv.length === 0 ? (
                    <p className="text-center text-gray-400 py-6 text-sm">Aucune entrée aujourd'hui</p>
                  ) : (
                    <table className="w-full">
                      <tbody>
                        {rapportsLiv.map(r => (
                          <tr key={r.id} className="border-b border-gray-50">
                            <td className="px-5 py-3 text-sm">{r.description}</td>
                            <td className="px-5 py-3 text-xs text-gray-400">
                              {new Date(r.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className={`px-5 py-3 text-sm font-bold text-right ${r.type === 'recette' ? 'text-green-600' : 'text-red-500'}`}>
                              {r.type === 'recette' ? '+' : '−'}{r.montant} USD
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
