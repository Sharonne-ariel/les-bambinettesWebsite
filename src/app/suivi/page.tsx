'use client'

import { useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { createClient } from '@supabase/supabase-js'
import { Search, Package, CheckCircle, Truck, Clock, XCircle } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const ETAPES = [
  { statut: 'en_attente_paiement', label: { fr: 'Paiement reçu', en: 'Payment received' }, icon: Clock },
  { statut: 'paiement_verifie', label: { fr: 'Paiement vérifié', en: 'Payment verified' }, icon: CheckCircle },
  { statut: 'en_preparation', label: { fr: 'En préparation', en: 'Preparing' }, icon: Package },
  { statut: 'en_livraison', label: { fr: 'En livraison', en: 'On the way' }, icon: Truck },
  { statut: 'livre', label: { fr: 'Livré', en: 'Delivered' }, icon: CheckCircle },
]

const ORDRE_STATUTS = ['en_attente_paiement', 'paiement_verifie', 'en_preparation', 'en_livraison', 'livre']

export default function SuiviCommande() {
  const { locale } = useLanguage()
  const [numeroCommande, setNumeroCommande] = useState('')
  const [telephone, setTelephone] = useState('')
  const [commandes, setCommandes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState('')
  const [rechercheFaite, setRechercheFaite] = useState(false)

  const rechercherCommande = async () => {
    if (!numeroCommande.trim() || !telephone.trim()) {
      setErreur(locale === 'fr' ? 'Veuillez remplir les deux champs' : 'Please fill both fields')
      return
    }
    setLoading(true)
    setErreur('')

    const { data, error } = await supabase
      .from('commandes')
      .select('*')
      .eq('numero_commande', numeroCommande.trim().toUpperCase())
      .eq('client_telephone', telephone.trim())

    setLoading(false)
    setRechercheFaite(true)

    if (error || !data || data.length === 0) {
      setCommandes([])
      setErreur(locale === 'fr' ? 'Commande introuvable. Vérifiez le numéro et le téléphone.' : 'Order not found. Check your order number and phone.')
      return
    }

    setCommandes(data)
  }

  const getEtapeActuelle = (statut: string) => ORDRE_STATUTS.indexOf(statut)

  return (
    <>
      <Navbar />
      <main className="pt-16">

        {/* HEADER */}
        <section className="bg-black text-white py-16 px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {locale === 'fr' ? 'Suivre ma commande' : 'Track my order'}
          </h1>
          <p className="text-gray-400 max-w-md mx-auto">
            {locale === 'fr'
              ? 'Entrez votre numéro de commande et votre téléphone pour suivre votre livraison'
              : 'Enter your order number and phone to track your delivery'}
          </p>
        </section>

        <section className="max-w-2xl mx-auto px-6 py-12">

          {/* FORMULAIRE RECHERCHE */}
          <div className="bg-white border border-gray-100 p-8 mb-8">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">
                  {locale === 'fr' ? 'Numéro de commande' : 'Order number'}
                </label>
                <input
                  type="text"
                  value={numeroCommande}
                  onChange={e => setNumeroCommande(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && rechercherCommande()}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none transition-colors font-mono uppercase"
                  placeholder="BB260310-1234"
                />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">
                  {locale === 'fr' ? 'Numéro de téléphone' : 'Phone number'}
                </label>
                <input
                  type="tel"
                  value={telephone}
                  onChange={e => setTelephone(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && rechercherCommande()}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none transition-colors"
                  placeholder="+243 XXX XXX XXX"
                />
              </div>

              {erreur && <p className="text-red-500 text-sm">{erreur}</p>}

              <button
                onClick={rechercherCommande}
                disabled={loading}
                className="flex items-center justify-center gap-3 bg-black text-white text-sm tracking-widest uppercase px-8 py-4 hover:bg-gray-800 transition-colors disabled:opacity-50">
                <Search size={16} />
                {loading
                  ? (locale === 'fr' ? 'Recherche...' : 'Searching...')
                  : (locale === 'fr' ? 'Rechercher' : 'Search')}
              </button>
            </div>
          </div>

          {/* RÉSULTATS */}
          {commandes.map(commande => (
            <div key={commande.id} className="bg-white border border-gray-100 p-8 mb-6">

              {/* Info commande */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">
                    {locale === 'fr' ? 'Commande' : 'Order'}
                  </p>
                  <p className="font-mono font-bold text-lg">{commande.numero_commande}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(commande.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                {commande.statut === 'refuse' ? (
                  <div className="flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1.5 rounded-full">
                    <XCircle size={14} />
                    <span className="text-xs font-medium">{locale === 'fr' ? 'Refusé' : 'Refused'}</span>
                  </div>
                ) : commande.statut === 'livre' ? (
                  <div className="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1.5 rounded-full">
                    <CheckCircle size={14} />
                    <span className="text-xs font-medium">{locale === 'fr' ? 'Livré' : 'Delivered'}</span>
                  </div>
                ) : null}
              </div>

              {/* Produit */}
              <div className="bg-gray-50 p-4 mb-8">
                <p className="text-xs text-gray-400 tracking-widest uppercase mb-2">{locale === 'fr' ? 'Article' : 'Item'}</p>
                <p className="font-medium">{commande.produit_nom}</p>
                <p className="text-sm text-gray-500">{commande.taille} · {commande.couleur} · Qté: {commande.quantite}</p>
              </div>

              {/* Timeline */}
              {commande.statut !== 'refuse' && (
                <div>
                  <p className="text-xs text-gray-400 tracking-widest uppercase mb-6">{locale === 'fr' ? 'Suivi' : 'Tracking'}</p>
                  <div className="flex flex-col gap-0">
                    {ETAPES.map((etape, index) => {
                      const etapeActuelle = getEtapeActuelle(commande.statut)
                      const estFait = index <= etapeActuelle
                      const estActuel = index === etapeActuelle
                      const Icon = etape.icon

                      return (
                        <div key={etape.statut} className="flex items-start gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                              estFait ? 'bg-black text-white' : 'bg-gray-100 text-gray-300'
                            }`}>
                              <Icon size={14} />
                            </div>
                            {index < ETAPES.length - 1 && (
                              <div className={`w-0.5 h-8 mt-1 ${estFait && index < etapeActuelle ? 'bg-black' : 'bg-gray-100'}`} />
                            )}
                          </div>
                          <div className="pt-1.5 pb-6">
                            <p className={`text-sm font-medium ${estFait ? 'text-black' : 'text-gray-300'}`}>
                              {etape.label[locale as 'fr' | 'en']}
                            </p>
                            {estActuel && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                {locale === 'fr' ? 'Statut actuel' : 'Current status'}
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {commande.statut === 'refuse' && (
                <div className="bg-red-50 border border-red-100 p-4 text-sm text-red-700">
                  {locale === 'fr'
                    ? 'Votre commande a été refusée. Contactez-nous sur WhatsApp pour plus d\'informations.'
                    : 'Your order was refused. Contact us on WhatsApp for more information.'}
                </div>
              )}
            </div>
          ))}

        </section>
      </main>
      <Footer />
    </>
  )
}