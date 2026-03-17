import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-black text-white py-16 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div>
          <h3 className="text-lg font-bold tracking-widest uppercase mb-4">Les Bambinettes</h3>
          <p className="text-gray-400 text-sm leading-relaxed">Bébés heureux, parentalité positive.</p>
        </div>
        <div>
          <h4 className="text-sm tracking-widest uppercase mb-4">Navigation</h4>
          <div className="flex flex-col gap-3">
            <Link href="/catalogue" className="text-gray-400 text-sm hover:text-white transition-colors">Catalogue</Link>
            <Link href="/contact" className="text-gray-400 text-sm hover:text-white transition-colors">Contact</Link>
            <Link href="/conditions" className="text-gray-400 text-sm hover:text-white transition-colors">Conditions générales</Link>
          </div>
        </div>
        <div>
          <h4 className="text-sm tracking-widest uppercase mb-4">Nous suivre</h4>
          <div className="flex flex-col gap-3">
            <a href="https://instagram.com" target="_blank" className="text-gray-400 text-sm hover:text-white transition-colors">Instagram</a>
            <a href="https://wa.me/" target="_blank" className="text-gray-400 text-sm hover:text-white transition-colors">WhatsApp</a>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-gray-600 text-xs tracking-widest uppercase">
        © 2026 Les Bambinettes — Tous droits réservés
      </div>
    </footer>
  )
}