import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const attempts = new Map<string, { count: number; resetTime: number }>()

function checkLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 15 * 60 * 1000
  const maxAttempts = 10
  const record = attempts.get(ip)
  if (!record || now > record.resetTime) {
    attempts.set(ip, { count: 1, resetTime: now + windowMs })
    return true
  }
  if (record.count >= maxAttempts) return false
  record.count++
  return true
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  if (!checkLimit(ip)) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' }, { status: 429 })
  }

  const { telephone, mot_de_passe } = await request.json()

  if (!telephone || !mot_de_passe) {
    return NextResponse.json({ error: 'Identifiants manquants' }, { status: 400 })
  }

  const { data: livreur } = await supabase
    .from('livreurs')
    .select('*')
    .eq('telephone', telephone)
    .eq('actif', true)
    .single()

  if (!livreur) {
    return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 })
  }

  // Vérifier si le mot de passe est hashé (commence par $2b$) ou en clair
  let motDePasseValide = false
  if (livreur.mot_de_passe.startsWith('$2b$')) {
    motDePasseValide = await bcrypt.compare(mot_de_passe, livreur.mot_de_passe)
  } else {
    // Mot de passe en clair — on compare et on hashe pour la prochaine fois
    motDePasseValide = livreur.mot_de_passe === mot_de_passe
    if (motDePasseValide) {
      const hash = await bcrypt.hash(mot_de_passe, 12)
      await supabase.from('livreurs').update({ mot_de_passe: hash }).eq('id', livreur.id)
    }
  }

  if (!motDePasseValide) {
    return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 })
  }

  return NextResponse.json({ success: true, livreur: { id: livreur.id, nom: livreur.nom, telephone: livreur.telephone } })
}
