import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE,
  DEFAULT_THEME,
} from '../data/mockMenu'

const STORAGE_KEY = 'menu_digital_state_v1'
const DEFAULT_ADMIN_PASSWORD = '1234'

const ThemeContext = createContext(null)

function normalizeProducts(list) {
  return list.map((p) => ({
    ...p,
    available: p.available !== false,
    extras: Array.isArray(p.extras) ? p.extras : [],
  }))
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        theme: DEFAULT_THEME,
        store: DEFAULT_STORE,
        categories: DEFAULT_CATEGORIES,
        products: normalizeProducts(DEFAULT_PRODUCTS),
        adminPassword: DEFAULT_ADMIN_PASSWORD,
      }
    }
    const parsed = JSON.parse(raw)
    return {
      theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
      store: { ...DEFAULT_STORE, ...(parsed.store || {}) },
      categories: parsed.categories?.length
        ? parsed.categories
        : DEFAULT_CATEGORIES,
      products: parsed.products?.length
        ? normalizeProducts(parsed.products)
        : normalizeProducts(DEFAULT_PRODUCTS),
      adminPassword: parsed.adminPassword || DEFAULT_ADMIN_PASSWORD,
    }
  } catch {
    return {
      theme: DEFAULT_THEME,
      store: DEFAULT_STORE,
      categories: DEFAULT_CATEGORIES,
      products: normalizeProducts(DEFAULT_PRODUCTS),
      adminPassword: DEFAULT_ADMIN_PASSWORD,
    }
  }
}

export function getShapeClasses(cardShape) {
  switch (cardShape) {
    case 'square':
      return {
        card: 'rounded-none',
        image: 'rounded-none',
        imageCompact: 'rounded-none',
        button: 'rounded-none',
        pillButton: 'rounded-none',
        badge: 'rounded-none',
        input: 'rounded-none',
        modal: 'rounded-t-none sm:rounded-none',
      }
    case 'pill':
      return {
        card: 'rounded-3xl',
        image: 'rounded-3xl',
        imageCompact: 'rounded-full',
        button: 'rounded-full',
        pillButton: 'rounded-full',
        badge: 'rounded-full',
        input: 'rounded-full',
        modal: 'rounded-t-3xl sm:rounded-3xl',
      }
    case 'rounded':
    default:
      return {
        card: 'rounded-2xl',
        image: 'rounded-xl',
        imageCompact: 'rounded-xl',
        button: 'rounded-xl',
        pillButton: 'rounded-full',
        badge: 'rounded-lg',
        input: 'rounded-xl',
        modal: 'rounded-t-3xl sm:rounded-2xl',
      }
  }
}

function slugify(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `item-${Date.now()}`
  )
}

export function ThemeProvider({ children }) {
  const [state, setState] = useState(loadInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  // --- Theme & Store ---
  const updateTheme = (partial) => {
    setState((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...partial },
    }))
  }

  const resetTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: DEFAULT_THEME,
    }))
  }

  const updateStore = (partial) => {
    setState((prev) => ({
      ...prev,
      store: { ...prev.store, ...partial },
    }))
  }

  const updateAdminPassword = (newPassword) => {
    const clean = String(newPassword || '').trim()
    if (!clean) return
    setState((prev) => ({ ...prev, adminPassword: clean }))
  }

  // --- Products CRUD ---
  const addProduct = (productData) => {
    const id = `${slugify(productData.name)}-${Date.now().toString(36)}`
    const newProduct = {
      id,
      name: productData.name.trim(),
      categoryId: productData.categoryId,
      price: Number(productData.price) || 0,
      description: (productData.description || '').trim(),
      image:
        productData.image ||
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
      recommended: Boolean(productData.recommended),
      badge: productData.badge || null,
      available: productData.available !== false,
      extras: Array.isArray(productData.extras) ? productData.extras : [],
    }
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }))
  }

  const updateProduct = (id, partial) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, ...partial } : p,
      ),
    }))
  }

  const deleteProduct = (id) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }))
  }

  const toggleProductAvailability = (id) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, available: p.available === false } : p,
      ),
    }))
  }

  // --- Categories CRUD ---
  const addCategory = (name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = `${slugify(trimmed)}-${Date.now().toString(36)}`
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, { id, name: trimmed }],
    }))
  }

  const updateCategory = (id, name) => {
    const trimmed = name.trim()
    if (!trimmed || id === 'all') return
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === id ? { ...c, name: trimmed } : c,
      ),
    }))
  }

  const deleteCategory = (id) => {
    if (id === 'all') return
    setState((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== id)
      const fallbackCat = remaining.find((c) => c.id !== 'all')?.id || 'all'
      return {
        ...prev,
        categories: remaining,
        products: prev.products.map((p) =>
          p.categoryId === id ? { ...p, categoryId: fallbackCat } : p,
        ),
      }
    })
  }

  const moveCategory = (id, direction) => {
    if (id === 'all') return
    setState((prev) => {
      const allTab = prev.categories.find((c) => c.id === 'all')
      const editable = prev.categories.filter((c) => c.id !== 'all')
      const idx = editable.findIndex((c) => c.id === id)
      if (idx === -1) return prev
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= editable.length) return prev
      const next = [...editable]
      const [moved] = next.splice(idx, 1)
      next.splice(targetIdx, 0, moved)
      return {
        ...prev,
        categories: allTab ? [allTab, ...next] : next,
      }
    })
  }

  // --- Backup / Restore ---
  const exportBackup = () => ({
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: state.theme,
    store: state.store,
    categories: state.categories,
    products: state.products,
  })

  const importBackup = (data) => {
    if (!data || typeof data !== 'object') {
      throw new Error('El archivo JSON no tiene un formato válido.')
    }
    if (!data.store || !Array.isArray(data.products) || !Array.isArray(data.categories)) {
      throw new Error(
        'El respaldo debe contener los datos del local, categorías y productos.',
      )
    }
    const hasAllCategory = data.categories.some((c) => c.id === 'all')
    const categories = hasAllCategory
      ? data.categories
      : [{ id: 'all', name: 'Todas' }, ...data.categories]

    setState((prev) => ({
      ...prev,
      theme: { ...DEFAULT_THEME, ...(data.theme || {}) },
      store: { ...DEFAULT_STORE, ...(data.store || {}) },
      categories,
      products: normalizeProducts(data.products),
    }))
  }

  const shapeClasses = useMemo(
    () => getShapeClasses(state.theme.cardShape),
    [state.theme.cardShape],
  )

  const containerMaxWidth =
    state.theme.cardLayout === 'list-compact' ? 'max-w-md' : 'max-w-2xl'

  const value = useMemo(
    () => ({
      theme: state.theme,
      store: state.store,
      categories: state.categories,
      products: state.products,
      adminPassword: state.adminPassword,
      shapeClasses,
      containerMaxWidth,
      updateTheme,
      resetTheme,
      updateStore,
      updateAdminPassword,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductAvailability,
      addCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      exportBackup,
      importBackup,
    }),
    [state, shapeClasses, containerMaxWidth],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider')
  }
  return ctx
}
