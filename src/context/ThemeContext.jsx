import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE,
  DEFAULT_THEME,
} from '../data/mockMenu'

const STORAGE_KEY = 'menu_digital_state_v1'

const ThemeContext = createContext(null)

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        theme: DEFAULT_THEME,
        store: DEFAULT_STORE,
        categories: DEFAULT_CATEGORIES,
        products: DEFAULT_PRODUCTS,
      }
    }
    const parsed = JSON.parse(raw)
    return {
      theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
      store: { ...DEFAULT_STORE, ...(parsed.store || {}) },
      categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES,
      products: parsed.products?.length ? parsed.products : DEFAULT_PRODUCTS,
    }
  } catch {
    return {
      theme: DEFAULT_THEME,
      store: DEFAULT_STORE,
      categories: DEFAULT_CATEGORIES,
      products: DEFAULT_PRODUCTS,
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

export function ThemeProvider({ children }) {
  const [state, setState] = useState(loadInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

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
      shapeClasses,
      containerMaxWidth,
      updateTheme,
      resetTheme,
      updateStore,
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
