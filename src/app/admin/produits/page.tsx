'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Plus, Pencil, Trash2, X, Upload, Check } from 'lucide-react'
import Link from 'next/link'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const CATEGORIES = ['Packs Naissance', 'Vêtements', 'Chaussures', 'Accessoires']

const PRODUIT_VIDE = {
  nom: '', code_produit: '', categorie: 'Vêtements', description: '',
  tailles: [] as string[], couleurs: [] as string[],
  est_nouveaute: false, est_bestseller: false, actif: true,
  type_commande: 'whatsapp', images: [] as string[], prix: '', delai_livraison: 'standard', prix_solde: '', date_fin_solde: '', genre: 'Bébé', sous_categorie: 'Ensembles',
}

export default function AdminProduits() {
  const [produits, setProduits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProduit, setEditProduit] = useState<any>(null)
  const [form, setForm] = useState({ ...PRODUIT_VIDE })
  const [tailleInput, setTailleInput] = useState('')
  const [couleurInput, setCouleurInput] = useState('')
  const [newImages, setNewImages] = useState<File[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => { chargerProduits() }, [])

  const chargerProduits = async () => {
    setLoading(true)
    const { data } = await supabase.from('produits').select('*').order('created_at', { ascending: false })
    setProduits(data || [])
    setLoading(false)
  }

  const ouvrirFormulaire = (produit?: any) => {
    if (produit) {
      setEditProduit(produit)
      setForm({
        nom: produit.nom || '', code_produit: produit.code_produit || '',
        categorie: produit.categorie || 'Vêtements', description: produit.description || '',
        tailles: produit.tailles || [], couleurs: produit.couleurs || [],
        est_nouveaute: produit.est_nouveaute || false, est_bestseller: produit.est_bestseller || false,
        actif: produit.actif !== false, type_commande: produit.type_commande || 'whatsapp', delai_livraison: produit.delai_livraison || 'standard',
        images: produit.images || [], prix: produit.prix || '', prix_solde: produit.prix_solde || '', date_fin_solde: produit.date_fin_solde ? produit.date_fin_solde.slice(0, 16) : '', genre: produit.genre || 'Bébé', sous_categorie: produit.sous_categorie || 'Ensembles',
      })
    } else {
      setEditProduit(null)
      setForm({ ...PRODUIT_VIDE })
    }
    setNewImages([])
    setMessage('')
    setShowForm(true)
  }

  const fermerFormulaire = () => {
    setShowForm(false)
    setEditProduit(null)
    setNewImages([])
    setMessage('')
  }

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const total = form.images.length + newImages.length + files.length
    if (total > 4) {
      setMessage('Maximum 4 photos par produit')
      return
    }
    setNewImages(prev => [...prev, ...files])
  }

  const supprimerImageExistante = (url: string) => {
    setForm(prev => ({ ...prev, images: prev.images.filter(i => i !== url) }))
  }

  const supprimerNouvelleImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index))
  }

  const sauvegarder = async () => {
    if (!form.nom || !form.code_produit) {
      setMessage('Nom et code produit sont obligatoires')
      return
    }
    setSaving(true)
    setMessage('')

    // Upload nouvelles images
    const nouvellesUrls: string[] = []
    for (const img of newImages) {
      const ext = img.name.split('.').pop()
      const fileName = `${form.code_produit}_${Date.now()}.${ext}`
      const { data, error } = await supabase.storage
        .from('produits')
        .upload(fileName, img, { contentType: img.type, upsert: true })
      if (data) {
        const { data: urlData } = supabase.storage.from('produits').getPublicUrl(data.path)
        nouvellesUrls.push(urlData.publicUrl)
      } else {
        console.error("Upload error:", error); alert("Erreur upload: " + JSON.stringify(error))
      }
    }

    const allImages = [...form.images, ...nouvellesUrls]

    const produitData = {
      nom: form.nom,
      code_produit: form.code_produit,
      categorie: form.categorie,
      genre: form.genre,
      sous_categorie: form.sous_categorie,
      description: form.description,
      tailles: form.tailles,
      couleurs: form.couleurs,
      est_nouveaute: form.est_nouveaute,
      est_bestseller: form.est_bestseller,
      actif: form.actif,
      type_commande: form.type_commande,
      delai_livraison: (form as any).delai_livraison || 'standard',
      prix: form.prix ? parseFloat(form.prix) : null,
      prix_solde: form.prix_solde ? parseFloat(form.prix_solde) : null,
      date_fin_solde: form.date_fin_solde || null,
      images: allImages,
    }

    if (editProduit) {
      const { error } = await supabase.from('produits').update(produitData).eq('id', editProduit.id)
      if (error) { setMessage('Erreur: ' + error.message); setSaving(false); return }
      setMessage('Produit modifié ✓')
    } else {
      const { error } = await supabase.from('produits').insert(produitData)
      if (error) { setMessage('Erreur: ' + error.message); setSaving(false); return }
      setMessage('Produit ajouté ✓')
    }

    await chargerProduits()
    setSaving(false)
    setTimeout(() => fermerFormulaire(), 1500)
  }

  const supprimerProduit = async (id: string) => {
    if (!confirm('Supprimer ce produit ?')) return
    await supabase.from('produits').delete().eq('id', id)
    await chargerProduits()
  }

  const toggleActif = async (id: string, actif: boolean) => {
    await supabase.from('produits').update({ actif: !actif }).eq('id', id)
    await chargerProduits()
  }

  const totalPhotos = form.images.length + newImages.length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-gray-400 hover:text-white text-sm tracking-widest uppercase">← Dashboard</Link>
          <span className="text-gray-600">|</span>
          <h1 className="text-lg font-bold tracking-widest uppercase">Gestion Produits</h1>
        </div>
        <button onClick={() => ouvrirFormulaire()}
          className="flex items-center gap-2 bg-white text-black text-xs tracking-widest uppercase px-4 py-2 hover:bg-gray-100">
          <Plus size={14} /> Ajouter un produit
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : produits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">Aucun produit</p>
            <button onClick={() => ouvrirFormulaire()} className="bg-black text-white text-sm tracking-widest uppercase px-8 py-3">
              Ajouter le premier produit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {produits.map(produit => (
              <div key={produit.id} className={`bg-white border p-4 ${!produit.actif ? 'opacity-50' : ''} border-gray-100`}>
                {/* Galerie miniature */}
                <div className="grid grid-cols-4 gap-1 mb-4">
                  {[0,1,2,3].map(i => (
                    <div key={i} className={`aspect-square bg-gray-100 overflow-hidden ${i === 0 ? 'col-span-2 row-span-2' : ''}`}
                      style={i === 0 ? {gridRow: 'span 2'} : {}}>
                      {produit.images?.[i] ? (
                        <img src={produit.images[i]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-200 text-xs">+</div>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mb-1">{produit.code_produit} · {produit.categorie}</p>
                <h3 className="font-medium mb-1">{produit.nom}</h3>
                {produit.prix && <p className="text-sm font-bold mb-2">{produit.prix} USD</p>}
                <div className="flex flex-wrap gap-1 mb-3">
                  {produit.est_nouveaute && <span className="text-xs bg-black text-white px-2 py-0.5">Nouveau</span>}
                  {produit.est_bestseller && <span className="text-xs border border-black px-2 py-0.5">Best seller</span>}
                  <span className={`text-xs px-2 py-0.5 ${produit.type_commande === 'site' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                    {produit.type_commande === 'site' ? 'Site' : 'WhatsApp'}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                  <button onClick={() => toggleActif(produit.id, produit.actif)}
                    className={`text-xs px-3 py-1.5 border ${produit.actif ? 'border-green-200 text-green-600' : 'border-gray-200 text-gray-400'}`}>
                    {produit.actif ? 'Actif' : 'Inactif'}
                  </button>
                  <button onClick={() => ouvrirFormulaire(produit)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 border border-gray-200 hover:border-black">
                    <Pencil size={12} /> Modifier
                  </button>
                  <button onClick={() => supprimerProduit(produit.id)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 border border-gray-200 text-red-400 hover:border-red-400 ml-auto">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center overflow-y-auto py-8 px-4">
          <div className="bg-white w-full max-w-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-bold tracking-widest uppercase text-sm">
                {editProduit ? 'Modifier' : 'Nouveau produit'}
              </h2>
              <button onClick={fermerFormulaire}><X size={20} /></button>
            </div>

            <div className="px-6 py-6 flex flex-col gap-5">

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Nom *</label>
                  <input type="text" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" placeholder="Nom du produit" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Code *</label>
                  <input type="text" value={form.code_produit} onChange={e => setForm({...form, code_produit: e.target.value.toUpperCase()})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none font-mono" placeholder="BB001" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Genre</label>
                  <select value={form.genre} onChange={e => setForm({...form, genre: e.target.value, sous_categorie: "Ensembles"})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                    <option value="Bébé">Bébé</option>
                    <option value="Fille">Fille</option>
                    <option value="Garçon">Garçon</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Sous-catégorie</label>
                  <select value={form.sous_categorie} onChange={e => setForm({...form, sous_categorie: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                    {form.genre === "Bébé" && ["Bodies","Grenouillères","Ensembles","Robes","Packs naissance","Bonnets","Chaussettes","Chaussons","Chaussures","Couvertures","Sacs maternité"].map(s => <option key={s}>{s}</option>)}
                    {(form.genre === "Fille" || form.genre === "Garçon") && ["Ensembles","T-shirts","Chemises","Pantalons","Culottes","Robes","Accessoires","Chaussures","Vêtements de fête","Sous-vêtements","Sacs à dos"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Catégorie</label>
                  <select value={form.categorie} onChange={e => setForm({...form, categorie: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Prix (USD)</label>
                  <input type="number" value={form.prix} onChange={e => setForm({...form, prix: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" placeholder="0.00" step="0.01" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Prix solde (USD) — optionnel</label>
                  <input type="number" value={form.prix_solde} onChange={e => setForm({...form, prix_solde: e.target.value})}
                    className="w-full border border-red-200 px-3 py-2 text-sm focus:border-red-500 outline-none" placeholder="Prix promotionnel" step="0.01" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Fin de la promo — optionnel</label>
                  <input type="datetime-local" value={form.date_fin_solde} onChange={e => setForm({...form, date_fin_solde: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" />
                  <p className="text-xs text-gray-400 mt-1">Laisser vide = promo permanente</p>
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Commande via</label>
                  <select value={form.type_commande} onChange={e => setForm({...form, type_commande: e.target.value})}
                    className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none">
                    <option value="whatsapp">WhatsApp / Instagram</option>
                    <option value="site">Site (panier)</option>
                  </select>

                {/* DÉLAI LIVRAISON */}
                <div>
                  <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Délai de livraison</label>
                  <select value={(form as any).delai_livraison || 'standard'} onChange={e => setForm({...form, delai_livraison: e.target.value} as any)}
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-black outline-none">
                    <option value="express">Express — Même jour/lendemain</option>
                    <option value="semaine">Livraison le samedi</option>
                    <option value="standard_7_14">7 à 14 jours ouvrables</option>
                    <option value="standard">14 jours ouvrables</option>
                  </select>
                </div>
                </div>
              </div>

              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none resize-none" rows={3} />
              </div>

              {/* Tailles */}
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Tailles</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={tailleInput} onChange={e => setTailleInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { if (tailleInput.trim() && !form.tailles.includes(tailleInput.trim())) setForm(p => ({...p, tailles: [...p.tailles, tailleInput.trim()]})); setTailleInput('') }}}
                    className="flex-1 border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" placeholder="3M, 6M, S, M, L..." />
                  <button onClick={() => { if (tailleInput.trim() && !form.tailles.includes(tailleInput.trim())) setForm(p => ({...p, tailles: [...p.tailles, tailleInput.trim()]})); setTailleInput('') }}
                    className="bg-black text-white px-4 text-sm">+</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.tailles.map(t => (
                    <span key={t} className="flex items-center gap-1 bg-gray-100 px-3 py-1 text-sm">
                      {t} <button onClick={() => setForm(p => ({...p, tailles: p.tailles.filter(x => x !== t)}))}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Couleurs */}
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">Couleurs</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={couleurInput} onChange={e => setCouleurInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { if (couleurInput.trim() && !form.couleurs.includes(couleurInput.trim())) setForm(p => ({...p, couleurs: [...p.couleurs, couleurInput.trim()]})); setCouleurInput('') }}}
                    className="flex-1 border border-gray-200 px-3 py-2 text-sm focus:border-black outline-none" placeholder="Blanc, Rose, Beige..." />
                  <button onClick={() => { if (couleurInput.trim() && !form.couleurs.includes(couleurInput.trim())) setForm(p => ({...p, couleurs: [...p.couleurs, couleurInput.trim()]})); setCouleurInput('') }}
                    className="bg-black text-white px-4 text-sm">+</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.couleurs.map(c => (
                    <span key={c} className="flex items-center gap-1 bg-gray-100 px-3 py-1 text-sm">
                      {c} <button onClick={() => setForm(p => ({...p, couleurs: p.couleurs.filter(x => x !== c)}))}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.est_nouveaute} onChange={e => setForm({...form, est_nouveaute: e.target.checked})} />
                  <span className="text-sm">Nouveauté</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.est_bestseller} onChange={e => setForm({...form, est_bestseller: e.target.checked})} />
                  <span className="text-sm">Best seller</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.actif} onChange={e => setForm({...form, actif: e.target.checked})} />
                  <span className="text-sm">Actif</span>
                </label>
              </div>

              {/* Photos */}
              <div>
                <label className="text-xs tracking-widest uppercase text-gray-500 block mb-2">
                  Photos ({totalPhotos}/4) — face, dos, détail, porté
                </label>

                {/* Photos existantes */}
                {form.images.length > 0 && (
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {form.images.map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt="" className="w-20 h-20 object-cover border border-gray-200" />
                        <button onClick={() => supprimerImageExistante(url)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                          <X size={10} />
                        </button>
                        <p className="text-xs text-center text-gray-400 mt-1">
                          {i === 0 ? 'Face' : i === 1 ? 'Dos' : i === 2 ? 'Détail' : 'Porté'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Nouvelles photos */}
                {newImages.length > 0 && (
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {newImages.map((file, i) => (
                      <div key={i} className="relative">
                        <img src={URL.createObjectURL(file)} alt="" className="w-20 h-20 object-cover border border-blue-200" />
                        <button onClick={() => supprimerNouvelleImage(i)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                          <X size={10} />
                        </button>
                        <p className="text-xs text-center text-blue-400 mt-1">Nouvelle</p>
                      </div>
                    ))}
                  </div>
                )}

                {totalPhotos < 4 && (
                  <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-200 p-6 cursor-pointer hover:border-gray-400">
                    <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
                    <Upload size={20} className="text-gray-400" />
                    <p className="text-sm text-gray-500">Ajouter des photos ({4 - totalPhotos} restante(s))</p>
                    <p className="text-xs text-gray-400">JPG, PNG</p>
                  </label>
                )}
              </div>

              {message && (
                <p className={`text-sm font-medium ${message.includes('✓') ? 'text-green-600' : 'text-red-500'}`}>{message}</p>
              )}

              <div className="flex gap-3">
                <button onClick={fermerFormulaire}
                  className="flex-1 border border-gray-200 text-sm tracking-widest uppercase py-3 hover:border-black">
                  Annuler
                </button>
                <button onClick={sauvegarder} disabled={saving}
                  className="flex-1 bg-black text-white text-sm tracking-widest uppercase py-3 disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? 'Sauvegarde...' : <><Check size={16} /> Sauvegarder</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
