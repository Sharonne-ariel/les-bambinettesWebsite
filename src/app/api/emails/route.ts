import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const TEMPLATES: Record<string, (d: any) => { subject: string; html: string }> = {

  paiement_verifie: (d) => ({
    subject: `✅ Paiement confirmé — ${d.numero_commande}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Votre paiement a été confirmé ! 🎉</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>Nous avons bien reçu et vérifié votre paiement. Votre commande est maintenant en cours de traitement.</p>
        <div style="background:#f9f9f9;border:1px solid #eee;padding:16px;margin:24px 0;">
          <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;color:#999;letter-spacing:2px;">Commande</p>
          <p style="margin:0;font-weight:bold;font-size:18px;font-family:monospace;">${d.numero_commande}</p>
          <p style="margin:8px 0 0;font-size:14px;">${d.produit_nom}</p>
          <p style="margin:4px 0 0;font-size:13px;color:#666;">${d.taille} · ${d.couleur} · Qté: ${d.quantite}</p>
          ${d.montant ? `<p style="margin:8px 0 0;font-weight:bold;">${d.montant} USD</p>` : ''}
        </div>
        <p>Nous préparons votre commande avec soin. Vous recevrez un email dès qu'elle sera expédiée.</p>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes ✨</p>
      </div>`
  }),

  en_preparation: (d) => ({
    subject: `📦 Commande en préparation — ${d.numero_commande}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Votre commande est en préparation ! 📦</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>Notre équipe prépare votre commande avec le plus grand soin.</p>
        <div style="background:#f9f9f9;border:1px solid #eee;padding:16px;margin:24px 0;">
          <p style="margin:0;font-weight:bold;font-size:18px;font-family:monospace;">${d.numero_commande}</p>
          <p style="margin:8px 0 0;font-size:14px;">${d.produit_nom}</p>
          <p style="margin:4px 0 0;font-size:13px;color:#666;">${d.taille} · ${d.couleur} · Qté: ${d.quantite}</p>
        </div>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes ✨</p>
      </div>`
  }),

  en_livraison: (d) => ({
    subject: `🚚 Votre commande est en route — ${d.numero_commande}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Votre commande est en route ! 🚚</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>Votre commande a été remise à notre livreur et est en chemin vers vous.</p>
        <div style="background:#f9f9f9;border:1px solid #eee;padding:16px;margin:24px 0;">
          <p style="margin:0;font-weight:bold;font-size:18px;font-family:monospace;">${d.numero_commande}</p>
          <p style="margin:8px 0 0;font-size:14px;">${d.produit_nom}</p>
          ${d.montant ? `<p style="margin:8px 0 0;font-weight:bold;">Montant à payer : ${d.montant} USD</p>` : ''}
          ${d.client_adresse ? `<p style="margin:8px 0 0;font-size:13px;color:#666;">Adresse : ${d.client_adresse}${d.client_ville ? ', ' + d.client_ville : ''}</p>` : ''}
        </div>
        <p>Notre livreur vous contactera avant d'arriver. Tenez-vous disponible !</p>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes ✨</p>
      </div>`
  }),

  livre: (d) => ({
    subject: `✅ Commande livrée — ${d.numero_commande}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Commande livrée avec succès ! ✅</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>Votre commande a bien été livrée. Nous espérons que vous êtes satisfait(e) !</p>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:16px;margin:24px 0;">
          <p style="margin:0;font-weight:bold;font-size:18px;font-family:monospace;">${d.numero_commande}</p>
          <p style="margin:8px 0 0;font-size:14px;">${d.produit_nom}</p>
        </div>
        <p>Merci de votre confiance ! Partagez votre expérience sur Instagram @les_bambinettes 🩷</p>
        <div style="margin:24px 0;padding:16px;background:#fdf2f8;border:1px solid #f9a8d4;">
          <p style="margin:0;font-size:13px;">📱 WhatsApp : +243 897 651 509</p>
          <p style="margin:8px 0 0;font-size:13px;">📸 Instagram : @les_bambinettes</p>
        </div>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes ✨</p>
      </div>`
  }),

  refuse: (d) => ({
    subject: `❌ Commande refusée — ${d.numero_commande}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Information concernant votre commande</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>Nous n'avons pas pu valider votre commande <strong>${d.numero_commande}</strong>. Cela peut être dû à un problème avec votre reçu de paiement.</p>
        <p>Contactez-nous pour régulariser la situation :</p>
        <div style="margin:24px 0;padding:16px;background:#fef2f2;border:1px solid #fca5a5;">
          <p style="margin:0;font-size:13px;">📱 WhatsApp : +243 897 651 509</p>
          <p style="margin:8px 0 0;font-size:13px;">📸 Instagram : @les_bambinettes</p>
        </div>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes</p>
      </div>`
  }),

  code_promo: (d) => ({
    subject: `🎁 Un cadeau pour vous — Code promo Les Bambinettes`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="font-size:24px;font-weight:bold;border-bottom:2px solid #000;padding-bottom:12px;">Les Bambinettes</h1>
        <h2 style="font-size:18px;margin-top:24px;">Un cadeau spécialement pour vous ! 🎁</h2>
        <p>Bonjour <strong>${d.client_nom}</strong>,</p>
        <p>${d.message || 'Merci pour votre fidélité ! Voici un code promo exclusif.'}</p>
        <div style="text-align:center;margin:32px 0;padding:24px;background:#000;color:#fff;">
          <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:4px;color:#999;">Votre code promo</p>
          <p style="margin:0;font-size:32px;font-weight:bold;font-family:monospace;letter-spacing:4px;">${d.code}</p>
          <p style="margin:12px 0 0;font-size:14px;color:#ccc;">
            ${d.type === 'pourcentage' ? `${d.valeur}% de réduction` : `${d.valeur} USD de réduction`}
            ${d.min_commande > 0 ? ` — commande min. ${d.min_commande} USD` : ''}
          </p>
          ${d.date_expiration ? `<p style="margin:8px 0 0;font-size:12px;color:#999;">Valable jusqu'au ${new Date(d.date_expiration).toLocaleDateString('fr-FR')}</p>` : ''}
        </div>
        <p style="text-align:center;">
          <a href="${process.env.NEXT_PUBLIC_SITE_URL}/catalogue" style="background:#000;color:#fff;text-decoration:none;padding:12px 32px;font-size:12px;text-transform:uppercase;letter-spacing:2px;">
            Découvrir la collection
          </a>
        </p>
        <p style="margin-top:32px;font-size:13px;color:#999;">L'équipe Les Bambinettes ✨</p>
      </div>`
  }),
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { type, commande, promo, client_email, client_nom } = body
    const to = commande?.client_email || client_email
    if (!to) return NextResponse.json({ error: 'Email manquant' }, { status: 400 })

    let subject = ''
    let html = ''

    if (type === 'code_promo') {
      const t = TEMPLATES.code_promo({ client_nom, ...promo })
      subject = t.subject; html = t.html
    } else if (commande && TEMPLATES[type]) {
      const t = TEMPLATES[type](commande)
      subject = t.subject; html = t.html
    } else {
      return NextResponse.json({ error: 'Type invalide' }, { status: 400 })
    }

    const { error } = await resend.emails.send({
      from: 'Les Bambinettes <noreply@lesbambinettes.com>',
      to, subject, html,
    })

    if (error) return NextResponse.json({ error }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
