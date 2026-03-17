'use client'

import { useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { Search, Package, Clock, CheckCircle, Truck, XCircle, ArrowRight } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const STATUTS: Record<string, { label: { fr: string; en: string }; color: string; icon: any }> = {
  en_attente_paiement: { label: { fr: 'En attente paiement', en: 'Awaiting payment' }, color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  paiement_verifie: { label: { fr: 'Paiement vérifié', en: 'Payment verified' }, color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  en_preparation: { label: { fr: 'En préparation', en: 'Preparing' }, color: 'bg-purple-100 text-purple-800', icon: Package },
  en_livraison: { label: { fr: 'En livraison', en: 'On the way' }, color: 'bg-orange-100 text-orange-800', icon: Truck },
  livre: { label: { fr: 'Livré', en: 'Delivered' }, color: 'bg-green-100 text-green-800', icon: CheckCircle },
  refuse: { label: { fr: 'Refusé', en: 'Refused' }, color: 'bg-red-100 text-red-800', icon: XCircle },
}

export default function MesCommandes() {
  const { locale } = useLanguage()
  const [email, setEmail] = useState('')
  const [telephone, setTelephone] = useState('')
  const [commandes, setCommandes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState('')
  const [rechercheFaite, setRechercheFaite] = useState(false)

  const rechercherCommandes = async () => {
    if (!email.trim() || !telephone.trim()) {
      setErreur(locale === 'fr' ? 'Veuillez remplir les deux champs' : 'Please fill both fields')
      return
    }
    setLoading(true)
    setErreur('')

    const { data, error } = await supabase
      .from('commandes')
      .select('*')
      .eq('client_email', email.trim().toLowerCase())
      .eq('client_telephone', telephone.trim())
      .order('created_at', { ascending: false })

    setLoading(false)
    setRechercheFaite(true)

    if (error || !data || data.length === 0) {
      setCommandes([])
      setErreur(locale === 'fr'
        ? 'Aucune commande trouvée avec ces informations.'
        : 'No orders found with this information.')
      return
    }

    setCommandes(data)
  }

  // Grouper les commandes par numéro
  const commandesGroupees = commandes.reduce((acc, commande) => {
    const num = commande.numero_commande
    if (!acc[num]) acc[num] = []
    acc[num].push(commande)
    return acc
  }, {} as Record<string, any[]>)

  return (
    <>
      <Navbar />
      <main className="pt-16">

        {/* HEADER */}
        <section className="bg-black text-white py-16 px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {locale === 'fr' ? 'Mes commandes' : 'My orders'}
          </h1>
          <p className="text-gray-400 max-w-md mx-auto">
            {locale === 'fr'
              ? 'Entrez votre email et téléphone pour retrouver toutes vos commandes'
              : 'Enter your email and phone to find all your orders'}
          </p>
        </section>

        <section className="max-w-3xl mx-auto px-6 py-12">

          {/* FORMULAIRE */}
          <div className="bg-white border border-gray-100 p-8 mb-8">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && rechercherCommandes()}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none transition-colors"
                  placeholder="votre@email.com"
                />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">
                  {locale === 'fr' ? 'Téléphone' : 'Phone'}
                </label>
                <input
                  type="tel"
                  value={telephone}
                  onChange={e => setTelephone(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && rechercherCommandes()}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none transition-colors"
                  placeholder="+243 XXX XXX XXX"
                />
              </div>

              {erreur && <p className="text-red-500 text-sm">{erreur}</p>}

              <button
                onClick={rechercherCommandes}
                disabled={loading}
                className="flex items-center justify-center gap-3 bg-black text-white text-sm tracking-widest uppercase px-8 py-4 hover:bg-gray-800 transition-colors disabled:opacity-50">
                <Search size={16} />
                {loading
                  ? (locale === 'fr' ? 'Recherche...' : 'Searching...')
                  : (locale === 'fr' ? 'Voir mes commandes' : 'View my orders')}
              </button>
            </div>
          </div>

          {/* RÉSULTATS */}
          {rechercheFaite && commandes.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 tracking-widest uppercase mb-4">
                {Object.keys(commandesGroupees).length} {locale === 'fr' ? 'commande(s) trouvée(s)' : 'order(s) found'}
              </p>

              <div className="flex flex-col gap-4">
                {(Object.entries(commandesGroupees) as [string, any[]][]).map(([numero, articles]) => {
                  const premiere = articles[0]
                  const statut = STATUTS[premiere.statut] || STATUTS['en_attente_paiement']
                  const Icon = statut.icon

                  return (
                    <div key={numero} className="bg-white border border-gray-100 p-6 hover:border-gray-300 transition-colors">
                      
                      {/* Header commande */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="font-mono font-bold text-lg">{numero}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(premiere.created_at).toLocaleDateString('fr-FR', {
                              day: 'numeric', month: 'long', year: 'numeric'
                            })}
                          </p>
                        </div>
                        <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${statut.color}`}>
                          <Icon size={12} />
                          {statut.label[locale as 'fr' | 'en']}
                        </span>
                      </div>

                      {/* Articles */}
                      <div className="border-t border-gray-50 pt-4 mb-4">
                        {articles.map((article: any, i: number) => (
                          <div key={i} className="flex items-center gap-3 py-2">
                            <div className="w-10 h-10 bg-gray-100 flex items-center justify-center flex-shrink-0">
                              <Package size={16} className="text-gray-300" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">{article.produit_nom}</p>
                              <p className="text-xs text-gray-400">
                                {article.taille} · {article.couleur} · Qté: {article.quantite}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Paiement + actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <p className="text-xs text-gray-400 capitalize">
                          {premiere.methode_paiement?.replace(/_/g, ' ')}
                        </p>
                        <Link
                          href={`/suivi?commande=${numero}&telephone=${premiere.client_telephone}`}
                          className="flex items-center gap-2 text-xs tracking-widest uppercase hover:underline">
                          {locale === 'fr' ? 'Suivre' : 'Track'}
                          <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Pas encore commandé */}
          {!rechercheFaite && (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-4">
                {locale === 'fr' ? 'Pas encore de commande ?' : 'No orders yet?'}
              </p>
              <Link href="/catalogue"
                className="inline-block border border-black text-sm tracking-widest uppercase px-8 py-3 hover:bg-black hover:text-white transition-colors">
                {locale === 'fr' ? 'Voir le catalogue' : 'View catalogue'}
              </Link>
            </div>
          )}

        </section>
      </main>
      <Footer />
    </>
  )
}
