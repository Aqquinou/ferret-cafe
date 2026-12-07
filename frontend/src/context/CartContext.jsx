import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CART_KEY = 'ferret_cart'
const CartContext = createContext(null)

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  function add(product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
            : item
        )
      }
      return [...current, {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
        available: product.available,
        quantity: Math.min(99, quantity),
      }]
    })
  }

  function setQuantity(productId, quantity) {
    setItems((current) => current
      .map((item) => item.productId === productId
        ? { ...item, quantity: Math.max(1, Math.min(99, Number(quantity) || 1)) }
        : item))
  }

  function remove(productId) {
    setItems((current) => current.filter((item) => item.productId !== productId))
  }

  function clear() {
    setItems([])
  }

  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    add,
    setQuantity,
    remove,
    clear,
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
  return context
}
