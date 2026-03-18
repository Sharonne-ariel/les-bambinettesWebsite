'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { useCart } from '@/lib/CartContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { calculerFourchette, labelDelai } from '@/lib/livraison'
import { Gift, Shirt, Footprints, Sparkles, ArrowLeft, ShoppingBag, Check } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const INSTAGRAM = "https://www.instagram.com/les_bambinettes?igsh=MWI3cWNzZ2themdhNw%3D%3D&utm_source=qr"
const WHATSAPP_BASE = "https://wa.me/message/G5WRCXUP3CDYB1"

export default function PageProduit() {
  const params = useParams()
  const router = useRouter()
  const { locale } = useLanguage()
  const { addItem } = useCart()
  const [produit, setProduit] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [photoActive, setPhotoActive] = useState(0)
  const [tailleSelectionnee, setTailleSelectionnee] = useState('')
  const [couleurSelectionnee, setCouleurSelectionnee] = useState('')
  const [ajoute, setAjoute] = useState(false)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const charger = async () => {
      const { data } = await supabase.from('produits').select('*').eq('id', params.id).single()
      setProduit(data)
      setLoading(false)
    }
    charger()
  }, [params.id])

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-16">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </>
    )
  }

  if (!produit) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Produit introuvable</h1>
            <Link href="/catalogue" className="text-sm tracking-widest uppercase underline">Retour au catalogue</Link>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  const messageWhatsApp = encodeURIComponent(`Bonjour, je souhaite commander ce produit.\nProduit : ${produit.nom} (${produit.code_produit})\nTaille : ${tailleSelectionnee || '...'}\nCouleur : ${couleurSelectionnee || '...'}`)
  const lienWhatsApp = `${WHATSAPP_BASE}?text=${messageWhatsApp}`

  const IconCategorie = produit.categorie === 'Packs Naissance' ? Gift
    : produit.categorie === 'Vêtements' ? Shirt
    : produit.categorie === 'Chaussures' ? Footprints : Sparkles

  const handleAjouterPanier = () => {
    if (!tailleSelectionnee) { setErreur(locale === 'fr' ? 'Veuillez sélectionner une taille' : 'Please select a size'); return }
    if (!couleurSelectionnee) { setErreur(locale === 'fr' ? 'Veuillez sélectionner une couleur' : 'Please select a color'); return }
    setErreur('')
    addItem({ id: produit.id, nom: produit.nom, code_produit: produit.code_produit, categorie: produit.categorie, taille: tailleSelectionnee, couleur: couleurSelectionnee, quantite: 1, prix: (produit.prix_solde && (!produit.date_fin_solde || new Date(produit.date_fin_solde) > new Date())) ? produit.prix_solde : produit.prix || undefined })
    setAjoute(true)
    setTimeout(() => setAjoute(false), 2000)
  }

  const images = produit.images || []
  const labelsPhotos = [
    locale === 'fr' ? 'Face' : 'Front',
    locale === 'fr' ? 'Dos' : 'Back',
    locale === 'fr' ? 'Détail' : 'Detail',
    locale === 'fr' ? 'Porté' : 'Worn',
  ]

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <Link href="/catalogue" className="flex items-center gap-2 text-sm text-gray-400 hover:text-black transition-colors tracking-widest uppercase">
            <ArrowLeft size={16} />
            {locale === 'fr' ? 'Retour au catalogue' : 'Back to catalogue'}
          </Link>
        </div>

        <section className="max-w-6xl mx-auto px-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

            {/* GALERIE PHOTOS */}
            <div>
              {/* Photo principale */}
              <div className="aspect-square bg-gray-100 overflow-hidden mb-3 relative">
                {images[photoActive] ? (
                  <img src={images[photoActive]} alt={produit.nom}
                    className="w-full h-full object-contain bg-white" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <IconCategorie size={80} strokeWidth={0.8} className="text-gray-300" />
                  </div>
                )}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {produit.est_nouveaute && <span className="bg-black text-white text-xs px-3 py-1 tracking-widest uppercase">{locale === 'fr' ? 'Nouveau' : 'New'}</span>}
                  {produit.est_bestseller && <span className="bg-white text-black text-xs px-3 py-1 tracking-widest uppercase border border-black">Best seller</span>}
                </div>
              </div>

              {/* Miniatures */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.map((img: string, i: number) => (
                    <button key={i} onClick={() => setPhotoActive(i)}
                      className={`aspect-square overflow-hidden border-2 transition-colors ${photoActive === i ? 'border-black' : 'border-transparent'}`}>
                      <img src={img} alt={labelsPhotos[i]} className="w-full h-full object-contain bg-white" />
                    </button>
                  ))}
                </div>
              )}

              {/* Labels photos */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {images.map((_: string, i: number) => (
                    <p key={i} className="text-xs text-center text-gray-400">{labelsPhotos[i]}</p>
                  ))}
                </div>
              )}
            </div>

            {/* INFOS PRODUIT */}
            <div className="flex flex-col justify-center">
              <p className="text-xs text-gray-400 tracking-widest uppercase mb-2">{produit.code_produit} · {produit.categorie}</p>
              <h1 className="text-3xl md:text-4xl font-bold mb-3">{produit.nom}</h1>
              {(() => { const enSolde = produit.prix_solde && (!produit.date_fin_solde || new Date(produit.date_fin_solde) > new Date()); return produit.prix ? (<div className="flex items-center gap-3 mb-6 flex-wrap">{enSolde && <span className="bg-red-500 text-white text-xs px-2 py-1 font-bold tracking-widest uppercase">SOLDE</span>}{enSolde ? (<><span className="text-2xl font-bold text-red-500">{produit.prix_solde} USD</span><span className="text-lg text-gray-400 line-through">{produit.prix} USD</span></>) : (<span className="text-2xl font-bold">{produit.prix} USD</span>)}</div>) : null; })()}


              <p className="text-gray-600 leading-relaxed mb-8">{produit.description}</p>

              {/* Tailles */}
              {produit.tailles?.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs tracking-widest uppercase mb-3 font-medium">
                    {locale === 'fr' ? 'Taille' : 'Size'}
                    {tailleSelectionnee && <span className="text-gray-400 ml-2">— {tailleSelectionnee}</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {produit.tailles.map((taille: string) => (
                      <button key={taille} onClick={() => setTailleSelectionnee(taille)}
                        className={`px-4 py-2 text-sm border transition-colors ${tailleSelectionnee === taille ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'}`}>
                        {taille}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Couleurs */}
              {produit.couleurs?.length > 0 && (
                <div className="mb-8">
                  <p className="text-xs tracking-widest uppercase mb-3 font-medium">
                    {locale === 'fr' ? 'Couleur' : 'Color'}
                    {couleurSelectionnee && <span className="text-gray-400 ml-2">— {couleurSelectionnee}</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {produit.couleurs.map((couleur: string) => (
                      <button key={couleur} onClick={() => setCouleurSelectionnee(couleur)}
                        className={`px-4 py-2 text-sm border transition-colors ${couleurSelectionnee === couleur ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'}`}>
                        {couleur}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {erreur && <p className="text-red-500 text-sm mb-4">{erreur}</p>}

              {/* BOUTONS */}
              {produit.type_commande === 'site' ? (
                <div className="flex flex-col gap-3">
                  <button onClick={handleAjouterPanier}
                    className={`flex items-center justify-center gap-3 text-sm tracking-widest uppercase px-8 py-4 transition-colors ${ajoute ? 'bg-green-500 text-white' : 'bg-black text-white hover:bg-gray-800'}`}>
                    {ajoute ? <Check size={18} /> : <ShoppingBag size={18} />}
                    {ajoute ? (locale === 'fr' ? 'Ajouté !' : 'Added!') : (locale === 'fr' ? 'Ajouter au panier' : 'Add to cart')}
                  </button>
                  <button onClick={() => { handleAjouterPanier(); setTimeout(() => router.push('/panier'), 100) }}
                    className="border border-black text-sm tracking-widest uppercase px-8 py-4 hover:bg-black hover:text-white transition-colors">
                    {locale === 'fr' ? 'Commander maintenant' : 'Order now'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <a href={lienWhatsApp} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 bg-green-500 text-white text-sm tracking-widest uppercase px-8 py-4 hover:bg-green-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
                    {locale === 'fr' ? 'Commander sur WhatsApp' : 'Order on WhatsApp'}
                  </a>
                  <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 bg-black text-white text-sm tracking-widest uppercase px-8 py-4 hover:bg-gray-800 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                    {locale === 'fr' ? 'Commander sur Instagram' : 'Order on Instagram'}
                  </a>
                </div>
              )}
              <p className="text-xs text-gray-400 text-center mt-4">Référence : {produit.code_produit}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
