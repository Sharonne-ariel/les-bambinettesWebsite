'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Phone, CheckCircle, XCircle, TruckIcon, LogOut, PlusCircle } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Livreur() {
  const [livreur, setLivreur] = useState<any>(null)
  const [commandes, setCommandes] = useState<any[]>([])
  const [onglet, setOnglet] = useState<'livraisons' | 'rapport'>('livraisons')
  const [loginForm, setLoginForm] = useState({ telephone: '', mot_de_passe: '' })
  const [loginErreur, setLoginErreur] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [raisonModal, setRaisonModal] = useState<any>(null)
  const [raison, setRaison] = useState('')
  const [notifEnvoyee, setNotifEnvoyee] = useState<string[]>([])
  const [rapport, setRapport] = useState<any[]>([])
  const [newRapport, setNewRapport] = useState({ type: 'recette', montant: '', description: '' })
  const [rapportLoading, setRapportLoading] = useState(false)

  useEffect(() => {
    const session = localStorage.getItem('livreur_session')
    if (session) {
      const data = JSON.parse(session)
      setLivreur(data)
      chargerCommandes(data.id)
      chargerRapport(data.id)
    }
  }, [])

  const login = async () => {
    setLoginErreur('')
    setLoginLoading(true)
    try {
      const res = await fetch('/api/livreur/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      })
      const data = await res.json()
      if (data.success) {
        setLivreur(data.livreur)
        localStorage.setItem('livreur_session', JSON.stringify(data.livreur))
        chargerCommandes(data.livreur.id)
        chargerRapport(data.livreur.id)
      } else {
        setLoginErreur(data.error || 'Identifiants incorrects')
      }
    } catch {
      setLoginErreur('Erreur de connexion')
    }
    setLoginLoading(false)
  }

  const chargerCommandes = async (livreurId: string) => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('commandes')
      .select('*')
      .eq('livreur_id', livreurId)
      .in('statut', ['en_livraison', 'livre', 'non_livre'])
      .gte('updated_at', today)
      .order('created_at', { ascending: false })
    setCommandes(data || [])
  }

  const chargerRapport = async (livreurId: string) => {
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('rapports_livreur')
      .select('*')
      .eq('livreur_id', livreurId)
      .gte('date', today)
      .order('created_at', { ascending: false })
    setRapport(data || [])
  }

  const envoyerNotifWhatsApp = async (commande: any) => {
    const message = `Bonjour ${commande.client_nom} !\n\nVotre commande Les Bambinettes est en route !\n\n${commande.produit_nom}\nLivraison à : ${commande.client_adresse || commande.client_ville || 'votre adresse'}\nMontant à payer : ${commande.montant ? commande.montant + ' USD' : 'à confirmer'}\n\nNous arrivons bientôt. Merci de vous tenir disponible !\n\n— Les Bambinettes`
    const numero = commande.client_telephone?.replace(/\s/g, '').replace('+', '')
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
    await supabase.from('commandes').update({ notif_client_envoyee: true }).eq('id', commande.id)
    setNotifEnvoyee(prev => [...prev, commande.id])
    await chargerCommandes(livreur.id)
  }

  const confirmerLivraison = async (commandeId: string) => {
    setActionId(commandeId)
    await supabase.from('commandes').update({
      statut: 'livre',
      date_livraison_prevue: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString()
    }).eq('id', commandeId)
    // Email client
    const commande = commandes.find(c => c.id === commandeId)
    if (commande) {
      await fetch('/api/emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'livre', commande })
      })
      // Rapport recette
      await supabase.from('rapports_livreur').insert([{
        livreur_id: livreur.id,
        date: new Date().toISOString().split('T')[0],
        type: 'recette',
        montant: commande.montant || 0,
        description: `Livraison ${commande.numero_commande}`,
        commande_id: commandeId
      }])
    }
    await chargerCommandes(livreur.id)
    await chargerRapport(livreur.id)
    setActionId(null)
  }

  const marquerNonLivre = async (commandeId: string, raisonText: string) => {
    setActionId(commandeId)
    await supabase.from('commandes').update({
      statut: 'non_livre',
      raison_non_livraison: raisonText,
      updated_at: new Date().toISOString()
    }).eq('id', commandeId)
    await chargerCommandes(livreur.id)
    setRaisonModal(null)
    setRaison('')
    setActionId(null)
  }

  const ajouterRapport = async () => {
    if (!newRapport.montant || !newRapport.description) return
    setRapportLoading(true)
    await supabase.from('rapports_livreur').insert([{
      livreur_id: livreur.id,
      date: new Date().toISOString().split('T')[0],
      type: newRapport.type,
      montant: parseFloat(newRapport.montant),
      description: newRapport.description,
    }])
    setNewRapport({ type: 'recette', montant: '', description: '' })
    await chargerRapport(livreur.id)
    setRapportLoading(false)
  }

  const deconnecter = () => {
    localStorage.removeItem('livreur_session')
    setLivreur(null)
    setCommandes([])
  }

  const totalRecettes = rapport.filter(r => r.type === 'recette').reduce((a, r) => a + r.montant, 0)
  const totalDepenses = rapport.filter(r => r.type === 'depense').reduce((a, r) => a + r.montant, 0)

  // LOGIN
  if (!livreur) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h1 className="text-white font-bold tracking-widest uppercase text-lg">Les Bambinettes</h1>
            <p className="text-gray-400 text-xs mt-2 tracking-widest uppercase">Portail Livreur</p>
          </div>
          <div className="bg-white p-8">
            <h2 className="font-bold tracking-widest uppercase text-sm mb-6">Connexion</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Téléphone</label>
                <input type="tel" value={loginForm.telephone}
                  onChange={e => setLoginForm({ ...loginForm, telephone: e.target.value })}
                  placeholder="+243841311658"
                  className="w-full border border-gray-200 px-3 py-2.5 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Mot de passe</label>
                <input type="password" value={loginForm.mot_de_passe}
                  onChange={e => setLoginForm({ ...loginForm, mot_de_passe: e.target.value })}
                  onKeyDown={e => e.key === 'Enter' && login()}
                  className="w-full border border-gray-200 px-3 py-2.5 text-sm focus:border-black outline-none" />
              </div>
              {loginErreur && <p className="text-red-500 text-xs">{loginErreur}</p>}
              <button onClick={login} disabled={loginLoading}
                className="bg-black text-white text-xs tracking-widest uppercase py-3 hover:bg-gray-800 disabled:opacity-50">
                {loginLoading ? 'Connexion...' : 'Se connecter'}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
        <div>
          <p className="font-bold tracking-widest uppercase text-sm">Les Bambinettes</p>
          <p className="text-gray-400 text-xs mt-0.5">{livreur.nom}</p>
        </div>
        <button onClick={deconnecter} className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 tracking-widest uppercase">
          <LogOut size={14} /> Déconnexion
        </button>
      </div>

      {/* ONGLETS */}
      <div className="bg-black border-t border-gray-800 px-6 flex gap-1">
        <button onClick={() => setOnglet('livraisons')}
          className={`text-xs tracking-widest uppercase px-4 py-3 ${onglet === 'livraisons' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}>
          <TruckIcon size={13} className="inline mr-2" />Mes livraisons
        </button>
        <button onClick={() => setOnglet('rapport')}
          className={`text-xs tracking-widest uppercase px-4 py-3 ${onglet === 'rapport' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}>
          Rapport du jour
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">

        {/* LIVRAISONS */}
        {onglet === 'livraisons' && (
          <div className="flex flex-col gap-4">
            {commandes.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <TruckIcon size={48} strokeWidth={0.8} className="mx-auto mb-4" />
                <p className="text-sm">Aucune livraison assignée aujourd'hui</p>
              </div>
            ) : commandes.map(cmd => (
              <div key={cmd.id} className="bg-white border border-gray-100 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-mono text-xs text-gray-400">{cmd.numero_commande}</p>
                    <h3 className="font-bold mt-0.5">{cmd.client_nom}</h3>
                    <p className="text-sm text-gray-500">{cmd.produit_nom}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    cmd.statut === 'livre' ? 'bg-green-100 text-green-800' :
                    cmd.statut === 'non_livre' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {cmd.statut === 'livre' ? 'Livré' : cmd.statut === 'non_livre' ? 'Non livré' : 'En livraison'}
                  </span>
                </div>

                <div className="text-xs text-gray-500 flex flex-col gap-1 mb-4">
                  <p>📍 {cmd.client_adresse}, {cmd.client_ville}</p>
                  <p>📱 {cmd.client_telephone}</p>
                  {cmd.montant && <p className="font-bold text-black">💰 {cmd.montant} USD à encaisser</p>}
                </div>

                {cmd.statut === 'en_livraison' && (
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <a href={`tel:${cmd.client_telephone}`}
                        className="flex items-center gap-1.5 border border-gray-200 text-xs tracking-widest uppercase px-3 py-2 hover:border-black flex-1 justify-center">
                        <Phone size={12} /> Appeler
                      </a>
                      <button onClick={() => envoyerNotifWhatsApp(cmd)}
                        className={`flex items-center gap-1.5 text-xs tracking-widest uppercase px-3 py-2 flex-1 justify-center border ${notifEnvoyee.includes(cmd.id) || cmd.notif_client_envoyee ? 'border-green-200 text-green-600' : 'border-gray-200 hover:border-black'}`}>
                        {notifEnvoyee.includes(cmd.id) || cmd.notif_client_envoyee ? '✓ Notifié' : 'WhatsApp'}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => confirmerLivraison(cmd.id)} disabled={actionId === cmd.id}
                        className="flex items-center gap-1.5 bg-black text-white text-xs tracking-widest uppercase px-3 py-2.5 hover:bg-gray-800 flex-1 justify-center disabled:opacity-50">
                        <CheckCircle size={13} /> Livré
                      </button>
                      <button onClick={() => setRaisonModal(cmd)}
                        className="flex items-center gap-1.5 border border-red-200 text-red-500 text-xs tracking-widest uppercase px-3 py-2.5 hover:bg-red-50 flex-1 justify-center">
                        <XCircle size={13} /> Non livré
                      </button>
                    </div>
                  </div>
                )}

                {cmd.statut === 'non_livre' && cmd.raison_non_livraison && (
                  <p className="text-xs text-red-500 mt-2">Raison : {cmd.raison_non_livraison}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* RAPPORT */}
        {onglet === 'rapport' && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white border border-gray-100 p-4 text-center">
                <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">Recettes</p>
                <p className="font-bold text-green-600">{totalRecettes.toFixed(2)} USD</p>
              </div>
              <div className="bg-white border border-gray-100 p-4 text-center">
                <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">Dépenses</p>
                <p className="font-bold text-red-500">{totalDepenses.toFixed(2)} USD</p>
              </div>
              <div className="bg-black text-white p-4 text-center">
                <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">Balance</p>
                <p className="font-bold">{(totalRecettes - totalDepenses).toFixed(2)} USD</p>
              </div>
            </div>

            <div className="bg-white border border-gray-100 p-5">
              <h3 className="font-bold text-sm tracking-widest uppercase mb-4">Ajouter une entrée</h3>
              <div className="flex flex-col gap-3">
                <select value={newRapport.type} onChange={e => setNewRapport({ ...newRapport, type: e.target.value })}
                  className="border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                  <option value="recette">Recette</option>
                  <option value="depense">Dépense</option>
                </select>
                <input type="number" placeholder="Montant (USD)" value={newRapport.montant}
                  onChange={e => setNewRapport({ ...newRapport, montant: e.target.value })}
                  className="border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
                <input type="text" placeholder="Description" value={newRapport.description}
                  onChange={e => setNewRapport({ ...newRapport, description: e.target.value })}
                  className="border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
                <button onClick={ajouterRapport} disabled={rapportLoading}
                  className="flex items-center justify-center gap-2 bg-black text-white text-xs tracking-widest uppercase py-2.5 hover:bg-gray-800 disabled:opacity-50">
                  <PlusCircle size={13} /> Ajouter
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {rapport.map(r => (
                <div key={r.id} className="bg-white border border-gray-100 px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm">{r.description}</p>
                    <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <p className={`font-bold text-sm ${r.type === 'recette' ? 'text-green-600' : 'text-red-500'}`}>
                    {r.type === 'recette' ? '+' : '-'}{r.montant} USD
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL NON LIVRÉ */}
      {raisonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-6">
          <div className="bg-white w-full max-w-sm p-6">
            <h3 className="font-bold tracking-widest uppercase text-sm mb-4">Raison de non-livraison</h3>
            <p className="text-sm text-gray-500 mb-4">{raisonModal.client_nom} — {raisonModal.numero_commande}</p>
            <textarea value={raison} onChange={e => setRaison(e.target.value)}
              rows={4} placeholder="Ex: Client absent, adresse introuvable..."
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => marquerNonLivre(raisonModal.id, raison)} disabled={!raison.trim()}
                className="flex-1 bg-black text-white text-xs tracking-widest uppercase py-2.5 hover:bg-gray-800 disabled:opacity-50">
                Confirmer
              </button>
              <button onClick={() => { setRaisonModal(null); setRaison('') }}
                className="flex-1 border border-gray-200 text-xs tracking-widest uppercase py-2.5 hover:border-black">
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
