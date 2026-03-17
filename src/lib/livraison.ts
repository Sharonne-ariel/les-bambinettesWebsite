// Calcule la date de livraison estimée selon le type de délai
export function calculerDateLivraison(delai: string): Date {
  const now = new Date()
  const heure = now.getHours()
  const jour = now.getDay() // 0=dim, 1=lun, 2=mar, 3=mer, 4=jeu, 5=ven, 6=sam

  const addJoursOuvrables = (date: Date, jours: number): Date => {
    let d = new Date(date)
    let ajoutes = 0
    while (ajoutes < jours) {
      d.setDate(d.getDate() + 1)
      const j = d.getDay()
      if (j !== 0 && j !== 6) ajoutes++ // pas dimanche ni samedi
    }
    return d
  }

  const prochainSamedi = (depuis: Date): Date => {
    const d = new Date(depuis)
    const j = d.getDay()
    const joursRestants = j === 6 ? 7 : (6 - j)
    d.setDate(d.getDate() + joursRestants)
    return d
  }

  if (delai === 'express') {
    // Avant 12h → même jour, après 12h → lendemain
    if (heure < 12) return now
    const demain = new Date(now)
    demain.setDate(demain.getDate() + 1)
    return demain
  }

  if (delai === 'semaine') {
    // Lun/Mar → samedi cette semaine si commande avant 12h
    // Mer → samedi cette semaine si avant 12h
    // Jeu/Ven/Sam/Dim → samedi de la semaine suivante
    if ((jour === 1 || jour === 2) && heure < 12) return prochainSamedi(now)
    if (jour === 3 && heure < 12) return prochainSamedi(now)
    // Sinon samedi d'après
    const samCetteSemaine = prochainSamedi(now)
    const samSuivant = new Date(samCetteSemaine)
    samSuivant.setDate(samSuivant.getDate() + 7)
    if (jour === 1 || jour === 2 || jour === 3) return samSuivant // après 12h
    return samSuivant // jeu, ven, sam, dim
  }

  if (delai === 'standard_7_14') {
    // 7 à 14 jours ouvrables → on affiche 7 min, on retourne 14 max
    return addJoursOuvrables(now, 14)
  }

  // standard (14 jours ouvrables par défaut)
  return addJoursOuvrables(now, 14)
}

export function labelDelai(delai: string): string {
  switch (delai) {
    case 'express': return 'Express — Livraison aujourd\'hui ou demain'
    case 'semaine': return 'Livraison samedi'
    case 'standard_7_14': return '7 à 14 jours ouvrables'
    case 'standard': return '14 jours ouvrables'
    default: return '7 à 14 jours ouvrables'
  }
}

export function labelDelaiCourt(delai: string): string {
  switch (delai) {
    case 'express': return 'Express'
    case 'semaine': return 'Livraison samedi'
    case 'standard_7_14': return '7–14 jours'
    case 'standard': return '14 jours'
    default: return '7–14 jours'
  }
}

export function formatDateLivraison(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long'
  })
}

export function calculerFourchette(delai: string): string {
  const now = new Date()
  const heure = now.getHours()

  if (delai === 'express') {
    return heure < 12 ? "Aujourd'hui" : "Demain"
  }
  if (delai === 'semaine') {
    const date = calculerDateLivraison('semaine')
    return `Samedi ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
  }
  if (delai === 'standard_7_14') {
    const min = new Date(now)
    let ajoutes = 0
    while (ajoutes < 7) {
      min.setDate(min.getDate() + 1)
      if (min.getDay() !== 0 && min.getDay() !== 6) ajoutes++
    }
    const max = calculerDateLivraison('standard_7_14')
    return `${min.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} – ${max.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
  }
  const max = calculerDateLivraison('standard')
  return `Avant le ${max.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
}
