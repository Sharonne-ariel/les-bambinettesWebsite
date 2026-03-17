'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/lib/AuthContext'
import { useLanguage } from '@/lib/LanguageContext'
import { Eye, EyeOff } from 'lucide-react'

export default function Compte() {
  const { signIn, signUp } = useAuth()
  const { locale } = useLanguage()
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [showMdp, setShowMdp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  const [form, setForm] = useState({
    email: '', password: '', nom: '', telephone: ''
  })

  const handleSubmit = async () => {
    setErreur('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await signIn(form.email, form.password)
      if (error) {
        setErreur(locale === 'fr' ? 'Email ou mot de passe incorrect' : 'Invalid email or password')
      } else {
        router.push('/profil')
      }
    } else {
      if (!form.nom || !form.email || !form.password || !form.telephone) {
        setErreur(locale === 'fr' ? 'Veuillez remplir tous les champs' : 'Please fill all fields')
        setLoading(false)
        return
      }
      if (form.password.length < 6) {
        setErreur(locale === 'fr' ? 'Mot de passe trop court (6 caractères min)' : 'Password too short (min 6 chars)')
        setLoading(false)
        return
      }
      const { error } = await signUp(form.email, form.password, form.nom, form.telephone)
      if (error) {
        setErreur(error)
      } else {
        setSucces(locale === 'fr'
          ? 'Compte créé ! Vérifiez votre email pour confirmer votre inscription.'
          : 'Account created! Check your email to confirm.')
      }
    }
    setLoading(false)
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-gray-50">
        <section className="bg-black text-white py-14 px-6 text-center">
          <p className="text-xs tracking-[4px] uppercase text-gray-400 mb-2">Les Bambinettes</p>
          <h1 className="text-3xl font-bold tracking-tight">
            {mode === 'login'
              ? (locale === 'fr' ? 'Mon Compte' : 'My Account')
              : (locale === 'fr' ? 'Créer un compte' : 'Create Account')}
          </h1>
        </section>

        <section className="max-w-md mx-auto px-6 py-12">
          {/* TOGGLE */}
          <div className="flex mb-8 border border-gray-200">
            <button onClick={() => { setMode('login'); setErreur(''); setSucces('') }}
              className={`flex-1 py-3 text-xs tracking-widest uppercase transition-colors ${mode === 'login' ? 'bg-black text-white' : 'bg-white text-gray-500 hover:text-black'}`}>
              {locale === 'fr' ? 'Se connecter' : 'Login'}
            </button>
            <button onClick={() => { setMode('signup'); setErreur(''); setSucces('') }}
              className={`flex-1 py-3 text-xs tracking-widest uppercase transition-colors ${mode === 'signup' ? 'bg-black text-white' : 'bg-white text-gray-500 hover:text-black'}`}>
              {locale === 'fr' ? 'Créer un compte' : 'Sign up'}
            </button>
          </div>

          <div className="bg-white border border-gray-100 p-8">
            <div className="flex flex-col gap-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">
                      {locale === 'fr' ? 'Nom complet *' : 'Full name *'}
                    </label>
                    <input type="text" value={form.nom}
                      onChange={e => setForm({ ...form, nom: e.target.value })}
                      className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none"
                      placeholder={locale === 'fr' ? 'Votre nom complet' : 'Your full name'} />
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">
                      {locale === 'fr' ? 'Téléphone *' : 'Phone *'}
                    </label>
                    <input type="tel" value={form.telephone}
                      onChange={e => setForm({ ...form, telephone: e.target.value })}
                      className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none"
                      placeholder="+243 XXX XXX XXX" />
                  </div>
                </>
              )}

              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">Email *</label>
                <input type="email" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none"
                  placeholder="votre@email.com" />
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase text-gray-400 block mb-2">
                  {locale === 'fr' ? 'Mot de passe *' : 'Password *'}
                </label>
                <div className="relative">
                  <input type={showMdp ? 'text' : 'password'} value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none pr-12"
                    placeholder="••••••••" />
                  <button onClick={() => setShowMdp(!showMdp)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    {showMdp ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {erreur && <p className="text-red-500 text-sm">{erreur}</p>}
              {succes && <p className="text-green-600 text-sm">{succes}</p>}

              <button onClick={handleSubmit} disabled={loading}
                className="bg-black text-white text-sm tracking-widest uppercase py-4 hover:bg-gray-800 disabled:opacity-50 mt-2">
                {loading ? '...' : mode === 'login'
                  ? (locale === 'fr' ? 'Se connecter' : 'Login')
                  : (locale === 'fr' ? 'Créer mon compte' : 'Create account')}
              </button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
