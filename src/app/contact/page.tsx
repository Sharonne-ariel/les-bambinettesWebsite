'use client'

import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useLanguage } from '@/lib/LanguageContext'
import { MapPin, Phone, Instagram } from 'lucide-react'

const WHATSAPP = "https://wa.me/message/G5WRCXUP3CDYB1"
const INSTAGRAM = "https://www.instagram.com/les_bambinettes?igsh=MWI3cWNzZ2themdhNw%3D%3D&utm_source=qr"

export default function Contact() {
  const { locale } = useLanguage()

  return (
    <>
      <Navbar />
      <main className="pt-16">

        {/* HEADER */}
        <section className="bg-black text-white py-16 px-6 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {locale === 'fr' ? 'Contactez-nous' : 'Contact us'}
          </h1>
          <p className="text-gray-400 max-w-md mx-auto">
            {locale === 'fr'
              ? 'Nous sommes disponibles pour répondre à toutes vos questions'
              : 'We are available to answer all your questions'}
          </p>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            {/* WHATSAPP */}
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer"
              className="group border border-gray-100 p-8 hover:border-black transition-colors">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
              </div>
              <h2 className="text-lg font-bold mb-2 group-hover:underline">WhatsApp</h2>
              <p className="text-gray-500 text-sm mb-4">
                {locale === 'fr'
                  ? 'Écrivez-nous directement sur WhatsApp pour passer une commande ou poser vos questions.'
                  : 'Write to us directly on WhatsApp to place an order or ask your questions.'}
              </p>
              <span className="text-sm tracking-widest uppercase text-green-600 font-medium">
                {locale === 'fr' ? 'Nous écrire →' : 'Message us →'}
              </span>
            </a>

            {/* INSTAGRAM */}
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"
              className="group border border-gray-100 p-8 hover:border-black transition-colors">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mb-6">
                <Instagram size={24} className="text-white" />
              </div>
              <h2 className="text-lg font-bold mb-2 group-hover:underline">Instagram</h2>
              <p className="text-gray-500 text-sm mb-4">
                {locale === 'fr'
                  ? 'Suivez-nous sur Instagram pour découvrir nos nouveautés et nous envoyer un message.'
                  : 'Follow us on Instagram to discover our new arrivals and send us a message.'}
              </p>
              <span className="text-sm tracking-widest uppercase font-medium">
                {locale === 'fr' ? 'Nous suivre →' : 'Follow us →'}
              </span>
            </a>

            {/* TÉLÉPHONE */}
            <div className="border border-gray-100 p-8">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Phone size={24} className="text-gray-600" />
              </div>
              <h2 className="text-lg font-bold mb-2">
                {locale === 'fr' ? 'Téléphone' : 'Phone'}
              </h2>
              <p className="text-gray-500 text-sm mb-4">
                {locale === 'fr'
                  ? 'Appelez-nous directement pour toute question urgente.'
                  : 'Call us directly for any urgent questions.'}
              </p>
              <a href="tel:+243897651509" className="text-sm font-mono font-medium tracking-widest hover:underline">
                +243 897 651 509
              </a>
            </div>

            {/* SUIVI COMMANDE */}
            <div className="border border-gray-100 p-8">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <MapPin size={24} className="text-gray-600" />
              </div>
              <h2 className="text-lg font-bold mb-2">
                {locale === 'fr' ? 'Suivi de commande' : 'Order tracking'}
              </h2>
              <p className="text-gray-500 text-sm mb-4">
                {locale === 'fr'
                  ? 'Suivez votre commande en temps réel avec votre numéro de commande.'
                  : 'Track your order in real time with your order number.'}
              </p>
              <a href="/suivi" className="text-sm tracking-widest uppercase font-medium hover:underline">
                {locale === 'fr' ? 'Suivre ma commande →' : 'Track my order →'}
              </a>
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}