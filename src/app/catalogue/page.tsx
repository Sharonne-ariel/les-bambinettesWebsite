'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { Gift, Shirt, Footprints, Sparkles } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const GENRES = ['Tous', 'Bébé', 'Fille', 'Garçon', 'Soldes']

const SOUS_CATEGORIES: Record<string, string[]> = {
  'Garçon': ['Tous', 'Ensembles', 'T-shirts', 'Chemises', 'Pantalons', 'Culottes', 'Robes', 'Accessoires', 'Chaussures', 'Vêtements de fête', 'Sous-vêtements', 'Sacs à dos'],
  'Fille': ['Tous', 'Ensembles', 'T-shirts', 'Chemises', 'Pantalons', 'Culottes', 'Robes', 'Accessoires', 'Chaussures', 'Vêtements de fête', 'Sous-vêtements', 'Sacs à dos'],
  'Bébé': ['Tous', 'Bodies', 'Grenouillères', 'Ensembles', 'Packs naissance', 'Robes', 'Bonnets', 'Chaussettes', 'Chaussons', 'Chaussures', 'Couvertures', 'Sacs maternité'],
}

const IconCategorie = (categorie: string) => {
  if (categorie?.includes('Pack') || categorie?.includes('naissance')) return <Gift size={40} strokeWidth={0.8} className="text-gray-300" />
  if (categorie?.includes('Chaussure') || categorie?.includes('Chausson')) return <Footprints size={40} strokeWidth={0.8} className="text-gray-300" />
  if (categorie?.includes('Accessoire') || categorie?.includes('Bonnet') || categorie?.includes('Sac')) return <Sparkles size={40} strokeWidth={0.8} className="text-gray-300" />
  return <Shirt size={40} strokeWidth={0.8} className="text-gray-300" />
}

export default function Catalogue() {
  const { locale } = useLanguage()
  const [produits, setProduits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [genre, setGenre] = useState('Tous')
  const [sousCategorie, setSousCategorie] = useState('Tous')

  useEffect(() => {
    const charger = async () => {
      const { data } = await supabase
        .from('produits')
        .select('*')
        .eq('actif', true)
        .order('created_at', { ascending: false })
      setProduits(data || [])
      setLoading(false)
    }
    charger()
  }, [])

  useEffect(() => {
    setSousCategorie('Tous')
  }, [genre])

  const produitsFiltres = produits.filter(p => {
    if (genre === "Soldes") return p.prix_solde && (!p.date_fin_solde || new Date(p.date_fin_solde) > new Date())
    if (genre !== "Tous" && p.genre !== genre) return false
    if (sousCategorie !== 'Tous' && p.sous_categorie !== sousCategorie) return false
    return true
  })

  return (
    <>
      <Navbar />
      <main className="pt-16">

        {/* HEADER */}
        <section className="bg-black text-white py-16 px-6 text-center">
          <p className="text-xs tracking-[4px] uppercase text-gray-400 mb-3">Les Bambinettes</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {locale === 'fr' ? 'Catalogue' : 'Catalogue'}
          </h1>
        </section>

        {/* FILTRES GENRE */}
        <div className="sticky top-16 z-40 bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-6 py-4 flex gap-2 overflow-x-auto">
            {GENRES.map(g => (
              <button key={g} onClick={() => setGenre(g)}
                className={`flex-shrink-0 text-xs px-5 py-2.5 tracking-widest uppercase border transition-colors font-medium ${
                  genre === g ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'
                }`}>
                {g === 'Tous' ? (locale === 'fr' ? 'Tous' : 'All') : g}
              </button>
            ))}
          </div>

          {/* SOUS-CATÉGORIES */}
          {genre !== 'Tous' && genre !== 'Soldes' && (
            <div className="max-w-6xl mx-auto px-6 pb-3 flex gap-2 overflow-x-auto border-t border-gray-50">
              <div className="flex gap-2 pt-2">
                {SOUS_CATEGORIES[genre].map(sc => (
                  <button key={sc} onClick={() => setSousCategorie(sc)}
                    className={`flex-shrink-0 text-xs px-3 py-1.5 tracking-widest uppercase transition-colors ${
                      sousCategorie === sc ? 'text-black underline underline-offset-4 font-bold' : 'text-gray-400 hover:text-black'
                    }`}>
                    {sc === 'Tous' ? (locale === 'fr' ? 'Tout voir' : 'See all') : sc}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* GRILLE */}
        <section className="max-w-6xl mx-auto px-6 py-12">
          {/* Résumé */}
          <p className="text-xs text-gray-400 tracking-widest uppercase mb-6">
            {loading ? '...' : `${produitsFiltres.length} ${locale === 'fr' ? 'article(s)' : 'item(s)'}`}
          </p>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : produitsFiltres.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              {locale === 'fr' ? 'Aucun produit dans cette catégorie' : 'No products in this category'}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {produitsFiltres.map(produit => (
                <Link key={produit.id} href={`/produit/${produit.id}`} className="group">
                  <div className="aspect-[3/4] bg-gray-100 overflow-hidden relative mb-3">
                    {produit.images?.[0] ? (
                      <>
                        <img src={produit.images[0]} alt={produit.nom}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        {produit.images?.[1] && (
                          <img src={produit.images[1]} alt={produit.nom}
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {IconCategorie(produit.sous_categorie || produit.categorie)}
                      </div>
                    )}

                    {/* Badges haut */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {produit.est_nouveaute && (
                        <span className="bg-black text-white text-xs px-2 py-0.5 tracking-widest uppercase">
                          {locale === 'fr' ? 'Nouveau' : 'New'}
                        </span>
                      )}
                      {produit.est_bestseller && (
                        <span className="bg-white text-black text-xs px-2 py-0.5 tracking-widest uppercase border border-black">
                          Best seller
                        </span>
                      )}
                    </div>

                    {/* Badge commande */}
                    <div className="absolute bottom-2 right-2">
                      {produit.type_commande === 'whatsapp' ? (
                        <span className="bg-green-500 text-white text-xs px-2 py-0.5">WhatsApp</span>
                      ) : (
                        <span className="bg-black text-white text-xs px-2 py-0.5">
                          {locale === 'fr' ? 'Commander' : 'Order'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Infos */}
                  <p className="text-xs text-gray-400 mb-0.5">{produit.code_produit}</p>
                  <h3 className="text-sm font-medium group-hover:underline leading-tight mb-1">{produit.nom}</h3>
                  {produit.sous_categorie && (
                    <p className="text-xs text-gray-400 mb-1">{produit.sous_categorie}</p>
                  )}
                  {(() => {
                    const enSolde = produit.prix_solde && (!produit.date_fin_solde || new Date(produit.date_fin_solde) > new Date())
                    return produit.prix ? (
                      <div className="flex items-center gap-2 mt-1">
                        {enSolde && <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 font-bold">SOLDE</span>}
                        {enSolde ? (
                          <><span className="text-sm font-bold text-red-500">{produit.prix_solde} USD</span><span className="text-xs text-gray-400 line-through ml-1">{produit.prix} USD</span></>
                        ) : (
                          <span className="text-sm font-bold">{produit.prix} USD</span>
                        )}
                      </div>
                    ) : null
                  })()}
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  )
}
