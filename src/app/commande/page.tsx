'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { useCart } from '@/lib/CartContext'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { ArrowLeft, Upload, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Commande() {
  const { locale } = useLanguage()
  const { items, clearCart } = useCart()
  const router = useRouter()

  const [etape, setEtape] = useState(1)
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState('')
  const [methodesPaiement, setMethodesPaiement] = useState<any[]>([])

  const [formClient, setFormClient] = useState({
    nom: '', email: '', telephone: '', adresse: '', ville: '',
  })

  const [methodePaiement, setMethodePaiement] = useState('')
  const [recu, setRecu] = useState<File | null>(null)
  const [commandeId, setCommandeId] = useState('')

  useEffect(() => {
    const chargerParametres = async () => {
      const { data } = await supabase.from('parametres').select('*')
      if (data) {
        const get = (cle: string) => data.find((p: any) => p.cle === cle)?.valeur || ''
        setMethodesPaiement([
          { id: 'mpesa', nom: 'M-Pesa', numero: get('mpesa_numero'), nom_beneficiaire: get('mpesa_nom'), instruction: 'Envoyez le montant au numéro M-Pesa' },
          { id: 'airtel', nom: 'Airtel Money', numero: get('airtel_numero'), nom_beneficiaire: get('airtel_nom'), instruction: 'Envoyez le montant au numéro Airtel Money' },
          { id: 'orange', nom: 'Orange Money', numero: get('orange_numero'), nom_beneficiaire: get('orange_nom'), instruction: 'Envoyez le montant au numéro Orange Money' },
          { id: 'illico', nom: 'Illico Cash', numero: get('illico_numero'), nom_beneficiaire: get('illico_nom'), instruction: 'Envoyez le montant via Illico Cash' },
          { id: 'equity', nom: 'Equity BCDC', numero: get('equity_numero'), nom_beneficiaire: get('equity_nom'), instruction: 'Virement bancaire Equity BCDC — Cash Express ou Virement' },
        ])
      }
    }
    chargerParametres()
  }, [])

  if (items.length === 0 && etape !== 4) {
    return (
      <>
        <Navbar />
        <main className="pt-16 min-h-screen flex items-center justify-center">
          <div className="text-center px-6">
            <h1 className="text-2xl font-bold mb-4">{locale === 'fr' ? 'Votre panier est vide' : 'Your cart is empty'}</h1>
            <Link href="/catalogue" className="inline-block bg-black text-white text-sm tracking-widest uppercase px-10 py-4">
              {locale === 'fr' ? 'Voir le catalogue' : 'View catalogue'}
            </Link>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const handleSubmitCommande = () => {
    if (!formClient.nom || !formClient.email || !formClient.telephone) {
      setErreur(locale === 'fr' ? 'Veuillez remplir tous les champs obligatoires' : 'Please fill all required fields')
      return
    }
    setErreur('')
    setEtape(2)
  }

  const handleSubmitPaiement = () => {
    if (!methodePaiement) {
      setErreur(locale === 'fr' ? 'Veuillez choisir une méthode de paiement' : 'Please choose a payment method')
      return
    }
    setErreur('')
    setEtape(3)
  }

  const handleSubmitRecu = async () => {
    if (!recu) {
      setErreur(locale === 'fr' ? 'Veuillez uploader votre reçu de paiement' : 'Please upload your payment receipt')
      return
    }
    setLoading(true)
    setErreur('')
    try {
      const formData = new FormData()
      formData.append('recu', recu)
      formData.append('client_nom', formClient.nom)
      formData.append('client_email', formClient.email)
      formData.append('client_telephone', formClient.telephone)
      formData.append('client_adresse', formClient.adresse)
      formData.append('client_ville', formClient.ville)
      formData.append('methode_paiement', methodePaiement)
      formData.append('items', JSON.stringify(items))

      const res = await fetch('/api/commandes', { method: 'POST', body: formData })
      const data = await res.json()

      if (data.success) {
        setCommandeId(data.numero_commande)
        clearCart()
        setEtape(4)
      } else {
        setErreur(data.error || 'Une erreur est survenue')
      }
    } catch {
      setErreur('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const methodeSelectionnee = methodesPaiement.find(m => m.id === methodePaiement)

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-black text-white py-12 px-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight mb-4">
            {locale === 'fr' ? 'Finaliser la commande' : 'Checkout'}
          </h1>
          {etape < 4 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              {[1, 2, 3].map(n => (
                <div key={n} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${etape >= n ? 'bg-white text-black border-white' : 'border-gray-600 text-gray-600'}`}>
                    {etape > n ? <Check size={14} /> : n}
                  </div>
                  {n < 3 && <div className={`w-12 h-0.5 ${etape > n ? 'bg-white' : 'bg-gray-600'}`} />}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="max-w-2xl mx-auto px-6 py-12">

          {/* ÉTAPE 1 */}
          {etape === 1 && (
            <div>
              <h2 className="text-xl font-bold mb-8 tracking-widest uppercase">
                {locale === 'fr' ? 'Vos informations' : 'Your information'}
              </h2>
              <div className="flex flex-col gap-4">
                {[
                  { key: 'nom', label: locale === 'fr' ? 'Nom complet *' : 'Full name *', type: 'text', placeholder: locale === 'fr' ? 'Votre nom complet' : 'Your full name' },
                  { key: 'email', label: 'Email *', type: 'email', placeholder: 'votre@email.com' },
                  { key: 'telephone', label: locale === 'fr' ? 'Téléphone *' : 'Phone *', type: 'tel', placeholder: '+243 XXX XXX XXX' },
                  { key: 'adresse', label: locale === 'fr' ? 'Adresse' : 'Address', type: 'text', placeholder: locale === 'fr' ? 'Votre adresse' : 'Your address' },
                  { key: 'ville', label: locale === 'fr' ? 'Ville' : 'City', type: 'text', placeholder: locale === 'fr' ? 'Votre ville' : 'Your city' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">{field.label}</label>
                    <input type={field.type} value={formClient[field.key as keyof typeof formClient]}
                      onChange={e => setFormClient({...formClient, [field.key]: e.target.value})}
                      className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none"
                      placeholder={field.placeholder} />
                  </div>
                ))}
              </div>
              {erreur && <p className="text-red-500 text-sm mt-4">{erreur}</p>}
              <div className="flex justify-between mt-8">
                <Link href="/panier" className="flex items-center gap-2 text-sm text-gray-400 hover:text-black tracking-widest uppercase">
                  <ArrowLeft size={16} />{locale === 'fr' ? 'Retour' : 'Back'}
                </Link>
                <button onClick={handleSubmitCommande}
                  className="bg-black text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-800">
                  {locale === 'fr' ? 'Continuer' : 'Continue'}
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 2 */}
          {etape === 2 && (
            <div>
              <h2 className="text-xl font-bold mb-8 tracking-widest uppercase">
                {locale === 'fr' ? 'Méthode de paiement' : 'Payment method'}
              </h2>
              <div className="flex flex-col gap-3">
                {methodesPaiement.map(methode => (
                  <button key={methode.id} onClick={() => setMethodePaiement(methode.id)}
                    className={`flex items-center gap-4 p-4 border text-left transition-colors ${methodePaiement === methode.id ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${methodePaiement === methode.id ? 'border-black' : 'border-gray-300'}`}>
                      {methodePaiement === methode.id && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{methode.nom}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{methode.numero} — {methode.nom_beneficiaire}</p>
                    </div>
                  </button>
                ))}
              </div>
              {erreur && <p className="text-red-500 text-sm mt-4">{erreur}</p>}
              <div className="flex justify-between mt-8">
                <button onClick={() => setEtape(1)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-black tracking-widest uppercase">
                  <ArrowLeft size={16} />{locale === 'fr' ? 'Retour' : 'Back'}
                </button>
                <button onClick={handleSubmitPaiement}
                  className="bg-black text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-800">
                  {locale === 'fr' ? 'Continuer' : 'Continue'}
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 3 */}
          {etape === 3 && methodeSelectionnee && (
            <div>
              <h2 className="text-xl font-bold mb-4 tracking-widest uppercase">
                {locale === 'fr' ? 'Instructions de paiement' : 'Payment instructions'}
              </h2>
              <div className="bg-gray-50 border border-gray-200 p-6 mb-8">
                <p className="text-sm font-bold mb-1">{methodeSelectionnee.nom}</p>
                <p className="text-sm text-gray-600 mb-3">{methodeSelectionnee.instruction}</p>
                <p className="text-xl font-bold tracking-widest">{methodeSelectionnee.numero}</p>
                <p className="text-sm text-gray-500 mt-1">Au nom de : <strong>{methodeSelectionnee.nom_beneficiaire}</strong></p>
                <p className="text-xs text-gray-400 mt-3">
                  {locale === 'fr' ? 'Après le paiement, uploadez votre reçu ci-dessous' : 'After payment, upload your receipt below'}
                </p>
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-4">
                  {locale === 'fr' ? 'Reçu de paiement *' : 'Payment receipt *'}
                </label>
                <label className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed p-8 cursor-pointer transition-colors ${recu ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}>
                  <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e => setRecu(e.target.files?.[0] || null)} className="hidden" />
                  {recu ? (
                    <><Check size={24} className="text-green-500" /><p className="text-sm font-medium">{recu.name}</p><p className="text-xs text-gray-400">{locale === 'fr' ? 'Cliquez pour changer' : 'Click to change'}</p></>
                  ) : (
                    <><Upload size={24} className="text-gray-400" /><p className="text-sm text-gray-600">{locale === 'fr' ? 'Cliquez pour uploader votre reçu' : 'Click to upload your receipt'}</p><p className="text-xs text-gray-400">JPG, PNG ou PDF</p></>
                  )}
                </label>
              </div>

              {erreur && <p className="text-red-500 text-sm mt-4">{erreur}</p>}
              <div className="flex justify-between mt-8">
                <button onClick={() => setEtape(2)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-black tracking-widest uppercase">
                  <ArrowLeft size={16} />{locale === 'fr' ? 'Retour' : 'Back'}
                </button>
                <button onClick={handleSubmitRecu} disabled={loading}
                  className="bg-black text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-800 disabled:opacity-50">
                  {loading ? (locale === 'fr' ? 'Envoi...' : 'Sending...') : (locale === 'fr' ? 'Envoyer la commande' : 'Submit order')}
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 4 */}
          {etape === 4 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check size={32} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-4">{locale === 'fr' ? 'Commande reçue !' : 'Order received!'}</h2>
              <p className="text-gray-600 mb-2">{locale === 'fr' ? 'Numéro de commande :' : 'Order number:'}</p>
              <p className="text-xl font-bold tracking-widest mb-6">{commandeId}</p>
              <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">
                {locale === 'fr'
                  ? 'Votre commande est en attente de vérification du paiement. Vous recevrez un email de confirmation dès que le paiement sera approuvé.'
                  : 'Your order is pending payment verification. You will receive a confirmation email once payment is approved.'}
              </p>
              <Link href="/" className="inline-block bg-black text-white text-sm tracking-widest uppercase px-10 py-4 hover:bg-gray-800">
                {locale === 'fr' ? "Retour à l'accueil" : 'Back to home'}
              </Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  )
}
