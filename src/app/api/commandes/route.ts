import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'


// Rate limiting simple en mémoire
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 15 * 60 * 1000 // 15 minutes
  const maxRequests = 5 // max 5 commandes par 15 min par IP
  const record = rateLimitMap.get(ip)
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs })
    return true
  }
  if (record.count >= maxRequests) return false
  record.count++
  return true
}
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const resend = new Resend(process.env.RESEND_API_KEY)

function genererNumeroCommande() {
  const date = new Date()
  const annee = date.getFullYear().toString().slice(-2)
  const mois = String(date.getMonth() + 1).padStart(2, '0')
  const jour = String(date.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 9000) + 1000
  return `BB${annee}${mois}${jour}-${random}`
}

export async function POST(request: NextRequest) {
  try {
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ success: false, error: "Trop de tentatives. Réessayez dans 15 minutes." }, { status: 429 })
  }
    const formData = await request.formData()

    const client_nom = formData.get('client_nom') as string
    const client_email = formData.get('client_email') as string
    const client_telephone = formData.get('client_telephone') as string
    const client_adresse = formData.get('client_adresse') as string
    const client_ville = formData.get('client_ville') as string
    const methode_paiement = formData.get('methode_paiement') as string
    const items = JSON.parse(formData.get('items') as string)
    const recu = formData.get('recu') as File

    // Validation des inputs
    if (!client_nom || client_nom.trim().length < 2) 
      return NextResponse.json({ success: false, error: "Nom invalide" }, { status: 400 })
    if (!client_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client_email))
      return NextResponse.json({ success: false, error: "Email invalide" }, { status: 400 })
    if (!client_telephone || client_telephone.trim().length < 8)
      return NextResponse.json({ success: false, error: "Téléphone invalide" }, { status: 400 })
    if (!client_adresse || client_adresse.trim().length < 3)
      return NextResponse.json({ success: false, error: "Adresse invalide" }, { status: 400 })
    if (!methode_paiement)
      return NextResponse.json({ success: false, error: "Méthode de paiement requise" }, { status: 400 })
    if (!items || !Array.isArray(items) || items.length === 0)
      return NextResponse.json({ success: false, error: "Panier vide" }, { status: 400 })
    if (!recu || recu.size === 0)
      return NextResponse.json({ success: false, error: "Reçu de paiement requis" }, { status: 400 })
    if (recu.size > 5 * 1024 * 1024)
      return NextResponse.json({ success: false, error: "Reçu trop volumineux (max 5MB)" }, { status: 400 })
    if (!["image/jpeg","image/png","image/jpg","application/pdf"].includes(recu.type))
      return NextResponse.json({ success: false, error: "Format reçu invalide (JPG, PNG ou PDF)" }, { status: 400 })

    // Upload reçu dans Supabase Storage
    let recu_url = ''
    if (recu && recu.size > 0) {
      const buffer = await recu.arrayBuffer()
      const fileName = `recu_${Date.now()}_${recu.name.replace(/\s/g, '_')}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('recus')
        .upload(fileName, buffer, { contentType: recu.type })
      if (uploadError) {
        console.error('Upload error:', uploadError)
      } else if (uploadData) {
        recu_url = uploadData.path
      }
    }

    const numero_commande = genererNumeroCommande()

    // Sauvegarder chaque article
    for (const item of items) {
      const { error: dbError } = await supabase.from('commandes').insert({
        numero_commande,
        client_nom,
        client_email,
        client_telephone,
        client_adresse,
        client_ville,
        produit_nom: item.nom,
        produit_code: item.code_produit,
        taille: item.taille,
        couleur: item.couleur,
        quantite: item.quantite,
        methode_paiement,
        recu_url,
        statut: 'en_attente_paiement',
      })
      if (dbError) console.error('DB error:', dbError)
    }

    // Email confirmation client
    try {
      await resend.emails.send({
        from: 'Les Bambinettes <noreply@lesbambinettes.com>',
        to: client_email,
        subject: `Commande reçue — ${numero_commande}`,
        html: `
          <div style="font-family: Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #000; padding: 40px; text-align: center;">
              <h1 style="color: #fff; font-size: 24px; letter-spacing: 4px; margin: 0;">LES BAMBINETTES</h1>
            </div>
            <div style="padding: 40px;">
              <h2 style="font-size: 20px; margin-bottom: 16px;">Commande reçue ✓</h2>
              <p style="color: #666; margin-bottom: 24px;">
                Bonjour <strong>${client_nom}</strong>,<br/>
                Votre commande <strong>${numero_commande}</strong> a bien été reçue.
              </p>
              <div style="background: #f5f5f5; padding: 20px; margin-bottom: 24px;">
                <p style="margin: 0 0 8px; font-size: 14px;"><strong>Articles commandés :</strong></p>
                ${items.map((i: any) => `<p style="margin: 4px 0; font-size: 14px; color: #666;">• ${i.nom} — Taille: ${i.taille}, Couleur: ${i.couleur}</p>`).join('')}
              </div>
              <p style="color: #666; font-size: 14px;">
                Vous recevrez un email de confirmation dès que votre paiement sera approuvé.
              </p>
            </div>
            <div style="background: #000; padding: 20px; text-align: center;">
              <p style="color: #666; font-size: 12px; margin: 0;">© 2025 Les Bambinettes</p>
            </div>
          </div>
        `,
      })
    } catch (emailError) {
      console.error('Email error:', emailError)
      // On continue même si l'email échoue
    }

    return NextResponse.json({ success: true, numero_commande })

  } catch (error) {
    console.error('Erreur commande:', error)
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 })
  }
}
