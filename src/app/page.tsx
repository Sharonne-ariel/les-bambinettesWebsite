'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import Image from 'next/image'
import { Gift, Shirt, Footprints, Sparkles, Search } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const WHATSAPP = "https://wa.me/message/G5WRCXUP3CDYB1"
const INSTAGRAM = "https://www.instagram.com/les_bambinettes?igsh=MWI3cWNzZ2themdhNw%3D%3D&utm_source=qr"

export default function Home() {
  const { locale } = useLanguage()
  const [nouveautes, setNouveautes] = useState<any[]>([])
  const [bestsellers, setBestsellers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const charger = async () => {
      const [{ data: n }, { data: b }] = await Promise.all([
        supabase.from('produits').select('*').eq('est_nouveaute', true).eq('actif', true).limit(4),
        supabase.from('produits').select('*').eq('est_bestseller', true).eq('actif', true).limit(4),
      ])
      setNouveautes(n || [])
      setBestsellers(b || [])
      setLoading(false)
    }
    charger()
  }, [])

  const categories = [
    { nom: locale === 'fr' ? 'Packs Naissance' : 'Birth Packs', slug: 'Packs Naissance', icon: Gift, desc: locale === 'fr' ? 'Tout pour accueillir bébé' : 'Everything for baby' },
    { nom: locale === 'fr' ? 'Vêtements' : 'Clothing', slug: 'Vêtements', icon: Shirt, desc: locale === 'fr' ? 'Mode douce et élégante' : 'Soft and elegant fashion' },
    { nom: locale === 'fr' ? 'Chaussures' : 'Shoes', slug: 'Chaussures', icon: Footprints, desc: locale === 'fr' ? 'Premiers pas en douceur' : 'Gentle first steps' },
    { nom: locale === 'fr' ? 'Accessoires' : 'Accessories', slug: 'Accessoires', icon: Sparkles, desc: locale === 'fr' ? 'Les petits détails qui font tout' : 'Little details that matter' },
  ]


  const CartesProduits = ({ produits }: { produits: any[] }) => {
    if (loading) return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1 md:gap-2">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-gray-100 animate-pulse">
            <div className="aspect-[3/4]"></div>
            <div className="p-3">
              <div className="h-3 bg-gray-200 rounded mb-2 w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    )

    if (produits.length === 0) return (
      <div className="text-center py-12 text-gray-400 text-sm">
        {locale === 'fr' ? 'Aucun produit pour le moment' : 'No products yet'}
      </div>
    )

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1 md:gap-2">
        {produits.map(p => (
          <Link key={p.id} href={`/produit/${p.id}`} className="group cursor-pointer">
            <div className="aspect-[3/4] bg-gray-100 overflow-hidden relative">
              {p.images && p.images[0] ? (
                <Image
                  src={p.images[0]}
                  alt={p.nom}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Shirt size={48} strokeWidth={0.5} className="text-gray-300" />
                </div>
              )}
              {p.est_nouveaute && (
                <span className="absolute top-2 left-2 bg-black text-white text-[10px] tracking-widest uppercase px-2 py-1">
                  {locale === 'fr' ? 'Nouveau' : 'New'}
                </span>
              )}
            </div>
            <div className="pt-3 pb-4">
              <p className="text-xs text-gray-400 mb-1 tracking-wide">{p.categorie}</p>
              <h3 className="text-sm font-medium leading-tight group-hover:underline">{p.nom}</h3>
              {p.prix && <p className="text-sm mt-1 font-medium">{p.prix} USD</p>}
            </div>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <>
      <Navbar />
      <main>

        {/* HERO */}
        <section className="min-h-screen bg-black text-white flex items-center justify-center px-6 relative">
          <div className="text-center max-w-3xl">
            <p className="text-xs tracking-[6px] uppercase text-gray-400 mb-6">Les Bambinettes</p>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
              {locale === 'fr' ? (<>Bébé heureux,<br />parentalité positive</>) : (<>Happy Baby,<br />Positive Parenting</>)}
            </h1>
            <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
              {locale === 'fr'
                ? 'Une sélection de vêtements et accessoires pensés pour accompagner les premiers moments de bébé avec douceur et élégance.'
                : 'A selection of clothing and accessories designed to accompany your baby\'s first moments with softness and elegance.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/catalogue" className="bg-white text-black text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-100 transition-colors">
                {locale === 'fr' ? 'Découvrir' : 'Discover'}
              </Link>
              <a href={WHATSAPP} target="_blank" className="border border-white text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-white hover:text-black transition-colors">
                WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* CATÉGORIES */}
        <section className="py-16 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((cat, i) => {
                const Icon = cat.icon
                return (
                  <Link key={i} href={`/catalogue?categorie=${encodeURIComponent(cat.slug)}`}
                    className="group text-center p-6 border border-gray-100 hover:border-black transition-colors">
                    <Icon size={32} strokeWidth={1} className="mx-auto mb-3 text-gray-400 group-hover:text-black transition-colors" />
                    <h3 className="font-medium text-sm tracking-wide mb-1">{cat.nom}</h3>
                    <p className="text-xs text-gray-400">{cat.desc}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* NOUVEAUTÉS */}
        <section className="py-16 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold tracking-widest uppercase">
                {locale === 'fr' ? 'Nouveautés' : 'New arrivals'}
              </h2>
              <Link href="/catalogue?filtre=nouveautes" className="text-xs tracking-widest uppercase text-gray-400 hover:text-black flex items-center gap-2">
                {locale === 'fr' ? 'Voir tout' : 'See all'} →
              </Link>
            </div>
            <CartesProduits produits={nouveautes} />
          </div>
        </section>

        {/* BESTSELLERS */}
        {(bestsellers.length > 0 || loading) && (
          <section className="py-16 px-6 bg-gray-50">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold tracking-widest uppercase">
                  {locale === 'fr' ? 'Nos Bestsellers' : 'Bestsellers'}
                </h2>
                <Link href="/catalogue?filtre=bestsellers" className="text-xs tracking-widest uppercase text-gray-400 hover:text-black flex items-center gap-2">
                  {locale === 'fr' ? 'Voir tout' : 'See all'} →
                </Link>
              </div>
              <CartesProduits produits={bestsellers} />
            </div>
          </section>
        )}

        {/* SUIVI COMMANDE */}
        <section className="py-20 px-6 bg-black text-white">
          <div className="max-w-2xl mx-auto text-center">
            <Search size={32} strokeWidth={1} className="mx-auto mb-6 text-gray-400" />
            <h2 className="text-3xl font-bold mb-4">
              {locale === 'fr' ? 'Suivre ma commande' : 'Track my order'}
            </h2>
            <p className="text-gray-400 mb-8">
              {locale === 'fr'
                ? 'Vous avez déjà commandé ? Suivez l\'état de votre livraison en temps réel.'
                : 'Already ordered? Track your delivery status in real time.'}
            </p>
            <Link href="/suivi" className="inline-block bg-white text-black text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-100 transition-colors">
              {locale === 'fr' ? 'Suivre ma commande' : 'Track my order'}
            </Link>
          </div>
        </section>

        <section className="py-16 px-6 bg-gray-50 text-center">
          <p className="text-xs tracking-[4px] uppercase text-gray-400 mb-4">
            {locale === 'fr' ? 'Suivez-nous' : 'Follow us'}
          </p>
          <h2 className="text-2xl font-bold mb-6">@les_bambinettes</h2>
          <div className="flex justify-center gap-4">
            <a href={INSTAGRAM} target="_blank"
              className="bg-black text-white text-xs tracking-widest uppercase px-8 py-3 hover:bg-gray-800 transition-colors">
              Instagram
            </a>
            <a href={WHATSAPP} target="_blank"
              className="border border-black text-xs tracking-widest uppercase px-8 py-3 hover:bg-black hover:text-white transition-colors">
              WhatsApp
            </a>
          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
