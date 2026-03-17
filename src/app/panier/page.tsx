'use client'

import { useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { useCart } from '@/lib/CartContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { Trash2, ArrowLeft, ArrowRight, ShoppingBag, Tag, Check, X } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const FRAIS_LIVRAISON = 3.5

export default function Panier() {
  const { locale } = useLanguage()
  const { items, removeItem, updateQuantite, clearCart, totalPrix } = useCart()
  const [codePromo, setCodePromo] = useState('')
  const [promoAppliquee, setPromoAppliquee] = useState<any>(null)
  const [promoErreur, setPromoErreur] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)

  const appliquerPromo = async () => {
    if (!codePromo.trim()) return
    setPromoLoading(true)
    setPromoErreur('')
    const { data } = await supabase
      .from('codes_promo')
      .select('*')
      .eq('code', codePromo.toUpperCase().trim())
      .eq('actif', true)
      .single()

    if (!data) {
      setPromoErreur(locale === 'fr' ? 'Code promo invalide ou expiré' : 'Invalid or expired promo code')
      setPromoAppliquee(null)
    } else if (data.date_expiration && new Date(data.date_expiration) < new Date()) {
      setPromoErreur(locale === 'fr' ? 'Ce code promo a expiré' : 'This promo code has expired')
      setPromoAppliquee(null)
    } else if (data.usage_max && data.usage_count >= data.usage_max) {
      setPromoErreur(locale === 'fr' ? "Ce code a atteint sa limite d'utilisation" : 'This promo code has reached its usage limit')
      setPromoAppliquee(null)
    } else if (totalPrix < data.min_commande) {
      setPromoErreur(locale === 'fr' ? `Commande minimum de ${data.min_commande} USD requis` : `Minimum order of ${data.min_commande} USD required`)
      setPromoAppliquee(null)
    } else {
      setPromoAppliquee(data)
    }
    setPromoLoading(false)
  }

  const retirerPromo = () => {
    setPromoAppliquee(null)
    setCodePromo('')
    setPromoErreur('')
  }

  const calculerReduction = () => {
    if (!promoAppliquee) return 0
    if (promoAppliquee.type === 'pourcentage') return (totalPrix * promoAppliquee.valeur) / 100
    return promoAppliquee.valeur
  }

  const reduction = calculerReduction()
  const sousTotal = totalPrix
  const total = Math.max(0, sousTotal - reduction + FRAIS_LIVRAISON)

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="pt-16 min-h-screen flex items-center justify-center">
          <div className="text-center px-6">
            <ShoppingBag size={64} strokeWidth={1} className="mx-auto mb-6 text-gray-300" />
            <h1 className="text-2xl font-bold mb-4">
              {locale === 'fr' ? 'Votre panier est vide' : 'Your cart is empty'}
            </h1>
            <p className="text-gray-400 mb-8">
              {locale === 'fr' ? 'Découvrez notre catalogue et ajoutez des articles' : 'Browse our catalogue and add items'}
            </p>
            <Link href="/catalogue" className="inline-block bg-black text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-800">
              {locale === 'fr' ? 'Voir le catalogue' : 'View catalogue'}
            </Link>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-black text-white py-12 px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {locale === 'fr' ? 'Mon Panier' : 'My Cart'}
          </h1>
          <p className="text-gray-400 mt-2">{items.length} {locale === 'fr' ? 'article(s)' : 'item(s)'}</p>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-12">
          <Link href="/catalogue" className="flex items-center gap-2 text-sm text-gray-400 hover:text-black tracking-widest uppercase mb-8">
            <ArrowLeft size={16} />
            {locale === 'fr' ? 'Continuer mes achats' : 'Continue shopping'}
          </Link>

          <div className="flex flex-col lg:flex-row gap-8">

            {/* ARTICLES */}
            <div className="flex-1 flex flex-col gap-4">
              {items.map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-gray-100 bg-white">
                  <div className="w-20 h-20 bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-300 text-xs font-light">BB</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">{item.code_produit}</p>
                    <h3 className="font-medium text-sm leading-tight mb-1 truncate">{item.nom}</h3>
                    <p className="text-xs text-gray-500">
                      {locale === 'fr' ? 'Taille' : 'Size'}: {item.taille} · {locale === 'fr' ? 'Couleur' : 'Color'}: {item.couleur}
                    </p>
                    {item.prix && <p className="text-sm font-bold mt-1">{item.prix} USD / {locale === 'fr' ? 'unité' : 'unit'}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => updateQuantite(item.id, item.taille, item.couleur, item.quantite - 1)}
                      className="w-7 h-7 border border-gray-200 flex items-center justify-center hover:border-black text-sm">−</button>
                    <span className="w-6 text-center text-sm">{item.quantite}</span>
                    <button onClick={() => updateQuantite(item.id, item.taille, item.couleur, item.quantite + 1)}
                      className="w-7 h-7 border border-gray-200 flex items-center justify-center hover:border-black text-sm">+</button>
                  </div>
                  {item.prix && (
                    <p className="text-sm font-bold w-20 text-right flex-shrink-0">{(item.prix * item.quantite).toFixed(2)} USD</p>
                  )}
                  <button onClick={() => removeItem(item.id, item.taille, item.couleur)}
                    className="text-gray-300 hover:text-red-500 flex-shrink-0">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            {/* RÉSUMÉ */}
            <div className="lg:w-80 flex flex-col gap-4">

              {/* CODE PROMO */}
              <div className="bg-white border border-gray-100 p-4">
                <p className="text-xs tracking-widest uppercase font-medium mb-3 flex items-center gap-2">
                  <Tag size={13} /> {locale === 'fr' ? 'Code promo' : 'Promo code'}
                </p>
                {promoAppliquee ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Check size={14} className="text-green-500" />
                      <span className="text-sm font-medium text-green-700">{promoAppliquee.code}</span>
                      <span className="text-xs text-green-500">
                        -{promoAppliquee.type === 'pourcentage' ? `${promoAppliquee.valeur}%` : `${promoAppliquee.valeur} USD`}
                      </span>
                    </div>
                    <button onClick={retirerPromo} className="text-gray-400 hover:text-red-500">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={codePromo}
                      onChange={e => setCodePromo(e.target.value.toUpperCase())}
                      onKeyDown={e => e.key === 'Enter' && appliquerPromo()}
                      placeholder={locale === 'fr' ? 'Votre code' : 'Your code'}
                      className="flex-1 border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none uppercase"
                    />
                    <button onClick={appliquerPromo} disabled={promoLoading || !codePromo.trim()}
                      className="bg-black text-white text-xs px-4 py-2 hover:bg-gray-800 disabled:opacity-40 tracking-widest uppercase">
                      {promoLoading ? '...' : 'OK'}
                    </button>
                  </div>
                )}
                {promoErreur && <p className="text-red-500 text-xs mt-2">{promoErreur}</p>}
              </div>

              {/* TOTAL */}
              <div className="bg-gray-50 border border-gray-100 p-5">
                <h2 className="font-bold tracking-widest uppercase text-sm mb-4">
                  {locale === 'fr' ? 'Résumé' : 'Summary'}
                </h2>
                <div className="flex flex-col gap-2 mb-5">

                  {/* Articles */}
                  {items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs text-gray-500">
                      <span>{item.nom} x{item.quantite}</span>
                      <span>{item.prix ? `${(item.prix * item.quantite).toFixed(2)} USD` : '—'}</span>
                    </div>
                  ))}

                  <div className="border-t border-gray-200 pt-2 mt-1 flex flex-col gap-2">
                    {/* Sous-total */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{locale === 'fr' ? 'Sous-total' : 'Subtotal'}</span>
                      <span>{sousTotal > 0 ? `${sousTotal.toFixed(2)} USD` : '—'}</span>
                    </div>

                    {/* Réduction */}
                    {reduction > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>{locale === 'fr' ? 'Réduction' : 'Discount'} ({promoAppliquee.code})</span>
                        <span>−{reduction.toFixed(2)} USD</span>
                      </div>
                    )}

                    {/* Frais livraison */}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{locale === 'fr' ? 'Frais de livraison' : 'Shipping'}</span>
                      <span>{FRAIS_LIVRAISON.toFixed(2)} USD</span>
                    </div>

                    {/* Total */}
                    <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span>{sousTotal > 0 ? `${total.toFixed(2)} USD` : '—'}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/commande${promoAppliquee ? `?promo=${promoAppliquee.code}` : ''}`}
                  className="flex items-center justify-center gap-3 bg-black text-white text-sm tracking-widest uppercase px-6 py-4 hover:bg-gray-800 w-full">
                  {locale === 'fr' ? 'Passer la commande' : 'Checkout'}
                  <ArrowRight size={16} />
                </Link>

                <button onClick={clearCart}
                  className="w-full text-xs text-gray-400 hover:text-red-500 mt-3 tracking-widest uppercase underline">
                  {locale === 'fr' ? 'Vider le panier' : 'Clear cart'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
