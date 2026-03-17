'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

export type CartItem = {
  id: string
  nom: string
  code_produit: string
  categorie: string
  taille: string
  couleur: string
  quantite: number
  prix?: number
}

type CartContextType = {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string, taille: string, couleur: string) => void
  updateQuantite: (id: string, taille: string, couleur: string, quantite: number) => void
  clearCart: () => void
  totalItems: number
  totalPrix: number
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = (newItem: CartItem) => {
    setItems(prev => {
      const exists = prev.find(i => i.id === newItem.id && i.taille === newItem.taille && i.couleur === newItem.couleur)
      if (exists) {
        return prev.map(i =>
          i.id === newItem.id && i.taille === newItem.taille && i.couleur === newItem.couleur
            ? { ...i, quantite: i.quantite + 1 }
            : i
        )
      }
      return [...prev, newItem]
    })
  }

  const removeItem = (id: string, taille: string, couleur: string) => {
    setItems(prev => prev.filter(i => !(i.id === id && i.taille === taille && i.couleur === couleur)))
  }

  const updateQuantite = (id: string, taille: string, couleur: string, quantite: number) => {
    if (quantite <= 0) { removeItem(id, taille, couleur); return }
    setItems(prev => prev.map(i =>
      i.id === id && i.taille === taille && i.couleur === couleur ? { ...i, quantite } : i
    ))
  }

  const clearCart = () => setItems([])
  const totalItems = items.reduce((acc, i) => acc + i.quantite, 0)
  const totalPrix = items.reduce((acc, i) => acc + (i.prix || 0) * i.quantite, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantite, clearCart, totalItems, totalPrix }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}
