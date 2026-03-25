'use client'

import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'

export default function Conditions() {
  const { locale } = useLanguage()

  return (
    <>
      <Navbar />
      <main className="pt-16">
        <section className="bg-black text-white py-14 px-6 text-center">
          <p className="text-xs tracking-[4px] uppercase text-gray-400 mb-2">Les Bambinettes</p>
          <h1 className="text-3xl font-bold tracking-tight">
            {locale === 'fr' ? 'Conditions générales' : 'Terms & Conditions'}
          </h1>
        </section>

        <section className="max-w-3xl mx-auto px-6 py-16">
          <div className="flex flex-col gap-10 text-sm leading-relaxed text-gray-700">

            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Bienvenue chez Les Bambinettes' : 'Welcome to Les Bambinettes'}
              </h2>
              <p>
                {locale === 'fr'
                  ? 'Merci d\'avoir choisi notre boutique. Nous sommes ravis de vous compter parmi nos clients. ✨'
                  : 'Thank you for choosing our boutique. We are delighted to have you as a customer. ✨'}
              </p>
            </div>

            {/* PAIEMENT */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Modalités de paiement' : 'Payment terms'}
              </h2>

              <div className="flex flex-col gap-4">
                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="font-semibold text-black mb-2">
                    {locale === 'fr' ? 'Commandes via le site web' : 'Orders via website'}
                  </p>
                  <p>
                    {locale === 'fr'
                      ? 'Le paiement intégral du montant total est requis au moment de la commande.'
                      : 'Full payment of the total amount is required at the time of ordering.'}
                  </p>
                </div>

                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="font-semibold text-black mb-2">
                    {locale === 'fr' ? 'Commandes via WhatsApp & Instagram' : 'Orders via WhatsApp & Instagram'}
                  </p>
                  <p>
                    {locale === 'fr'
                      ? 'Pour les commandes de plus de 50 USD, un acompte de 50% est requis à la commande, avec le solde à régler à la livraison. En dessous de 50 USD, le paiement intégral est requis.'
                      : 'For orders over 50 USD, a 50% deposit is required at the time of order, with the balance due upon delivery. Below 50 USD, full payment is required.'}
                  </p>
                </div>
              </div>

              <p className="mt-4">
                {locale === 'fr'
                  ? 'Nous acceptons les paiements via M-Pesa, Airtel Money, Orange Money, Illico Cash et virement Equity BCDC.'
                  : 'We accept payments via M-Pesa, Airtel Money, Orange Money, Illico Cash and Equity BCDC transfer.'}
              </p>
            </div>

            {/* LIVRAISON */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Frais & délais de livraison' : 'Shipping fees & delivery times'}
              </h2>

              <div className="flex flex-col gap-4">
                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="font-semibold text-black mb-2">
                    {locale === 'fr' ? 'Kinshasa' : 'Kinshasa'}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {[
                      { fr: 'Frais de livraison : 3,50 USD (8 000 FC)', en: 'Delivery fee: 3.50 USD (8,000 FC)' },
                      { fr: 'Livraison Express : même jour si commande avant 12h, sinon le lendemain', en: 'Express delivery: same day if ordered before 12pm, otherwise next day' },
                      { fr: 'Livraison Samedi : commandes du lundi, mardi, mercredi avant 12h', en: 'Saturday delivery: orders placed Mon, Tue, Wed before 12pm' },
                      { fr: 'Délai standard : 7 à 14 jours ouvrables', en: 'Standard: 7 to 14 business days' },
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gray-300 mt-0.5">—</span>
                        <span>{locale === 'fr' ? item.fr : item.en}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gray-50 border border-gray-200 p-4">
                  <p className="font-semibold text-black mb-2">Lubumbashi</p>
                  <ul className="flex flex-col gap-2">
                    {[
                      { fr: 'Frais de livraison : 10 USD', en: 'Delivery fee: 10 USD' },
                      { fr: 'Les délais de livraison peuvent varier selon la disponibilité', en: 'Delivery times may vary depending on availability' },
                      { fr: 'Délai estimé : 14 à 21 jours ouvrables', en: 'Estimated time: 14 to 21 business days' },
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gray-300 mt-0.5">—</span>
                        <span>{locale === 'fr' ? item.fr : item.en}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-xs text-gray-500 italic">
                  {locale === 'fr'
                    ? '* Ces conditions s\'appliquent aux villes de Kinshasa et Lubumbashi. Pour toute autre ville, contactez-nous via WhatsApp.'
                    : '* These conditions apply to Kinshasa and Lubumbashi. For any other city, contact us via WhatsApp.'}
                </p>
              </div>
            </div>

            {/* MESSAGE WHATSAPP */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Message de bienvenue WhatsApp & Instagram' : 'WhatsApp & Instagram welcome message'}
              </h2>
              <div className="bg-gray-50 border border-gray-100 p-5 italic text-gray-600 flex flex-col gap-2">
                <p>"Bienvenue chez Les Bambinettes !</p>
                <p>Merci d'avoir choisi notre boutique.</p>
                <p>Notre délai de livraison est de 7 à 14 jours ouvrables à Kinshasa (frais : 3,50 USD / 8 000 FC) et peut varier à Lubumbashi (frais : 10 USD).</p>
                <p>Pour les commandes de plus de 50$, un acompte de 50% est requis, avec le solde à régler à la livraison.</p>
                <p>Dites-nous si cela vous convient et comment nous pouvons vous aider !</p>
                <p>Nous sommes ravis de vous compter parmi nos clients. ✨"</p>
              </div>
            </div>

            {/* RETOURS */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Retours & échanges' : 'Returns & exchanges'}
              </h2>
              <p>
                {locale === 'fr'
                  ? 'Tout article défectueux ou non conforme peut être retourné dans un délai de 7 jours suivant la réception. Contactez-nous via WhatsApp pour initier un retour.'
                  : 'Any defective or non-conforming item may be returned within 7 days of receipt. Contact us via WhatsApp to initiate a return.'}
              </p>
            </div>

            {/* DONNÉES */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Protection des données' : 'Data protection'}
              </h2>
              <p>
                {locale === 'fr'
                  ? 'Vos données personnelles (nom, email, téléphone, adresse) sont collectées uniquement pour le traitement de vos commandes et ne sont jamais partagées avec des tiers.'
                  : 'Your personal data (name, email, phone, address) is collected solely for order processing and is never shared with third parties.'}
              </p>
            </div>

            {/* CONTACT */}
            <div>
              <h2 className="text-black font-bold tracking-widest uppercase text-xs mb-4">
                {locale === 'fr' ? 'Contact' : 'Contact'}
              </h2>
              <p>
                {locale === 'fr'
                  ? 'Pour toute question, contactez-nous via WhatsApp au +243 897 651 509 ou sur Instagram @les_bambinettes.'
                  : 'For any questions, contact us via WhatsApp at +243 897 651 509 or on Instagram @les_bambinettes.'}
              </p>
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
