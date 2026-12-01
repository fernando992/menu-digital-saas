import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const CART_STORAGE_KEY = 'menu_digital_cart_v1'

const CartContext = createContext(null)

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function buildCartItemKey(productId, extras, notes) {
  const extraIds = [...extras]
    .map((e) => e.id)
    .sort()
    .join(',')
  const cleanNotes = (notes || '').trim().toLowerCase()
  return `${productId}__${extraIds}__${cleanNotes}`
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items])

  const addItem = useCallback(
    ({ product, extras = [], notes = '', quantity = 1 }) => {
      const availableExtras = extras.filter((ex) => ex.available !== false)
      const extrasTotal = availableExtras.reduce(
        (sum, ex) => sum + Number(ex.price || 0),
        0,
      )
      const unitPrice = Number(product.price) + extrasTotal
      const key = buildCartItemKey(product.id, availableExtras, notes)

      setItems((prev) => {
        const existing = prev.find((item) => item.key === key)
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            basePrice: Number(product.price),
            extras: availableExtras,
            notes: notes.trim(),
            unitPrice,
            quantity,
          },
        ]
      })
    },
    [],
  )

  const updateQuantity = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  /**
   * Synchronizes cart items against live product/extras availability from Supabase:
   * - Removes products that are deleted or have available === false
   * - Strips extras that are deleted or have available === false, recalculating unitPrice
   */
  const syncCartWithLiveStock = useCallback((liveProductsById) => {
    setItems((prev) => {
      const merged = new Map()

      for (const item of prev) {
        const liveProd = liveProductsById[item.productId]
        if (!liveProd || liveProd.available === false) {
          continue
        }

        const liveExtrasList = Array.isArray(liveProd.extras)
          ? liveProd.extras
          : []
        const liveExtrasById = Object.fromEntries(
          liveExtrasList.map((ex) => [ex.id, ex]),
        )

        const validExtras = (item.extras || []).filter((ex) => {
          const liveExtra = liveExtrasById[ex.id]
          return liveExtra && liveExtra.available !== false
        })

        const extrasTotal = validExtras.reduce(
          (sum, ex) => sum + Number(ex.price || 0),
          0,
        )
        const basePrice = Number(item.basePrice)
        const unitPrice = basePrice + extrasTotal
        const nextKey = buildCartItemKey(
          item.productId,
          validExtras,
          item.notes,
        )

        const existing = merged.get(nextKey)
        if (existing) {
          existing.quantity += item.quantity
        } else {
          merged.set(nextKey, {
            ...item,
            key: nextKey,
            extras: validExtras,
            unitPrice,
          })
        }
      }

      return Array.from(merged.values())
    })
  }, [])

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  const getProductQuantity = useCallback(
    (productId) =>
      items
        .filter((item) => item.productId === productId)
        .reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncCartWithLiveStock,
      totalItems,
      subtotal,
      getProductQuantity,
    }),
    [
      items,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncCartWithLiveStock,
      totalItems,
      subtotal,
      getProductQuantity,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de CartProvider')
  }
  return ctx
}
