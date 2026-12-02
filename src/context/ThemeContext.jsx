import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE,
  DEFAULT_THEME,
} from '../data/mockMenu'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const STORAGE_KEY = 'menu_digital_state_v2'
const DEFAULT_LOCAL_PASSWORD = '1234'

const ThemeContext = createContext(null)

function normalizeExtras(extras) {
  if (!Array.isArray(extras)) return []
  return extras.slice(0, 5).map((ex) => ({
    id: ex.id,
    name: ex.name,
    price: Number(ex.price || 0),
    available: ex.available !== false,
  }))
}

function normalizeProducts(list) {
  return list.map((p, index) => ({
    ...p,
    price: Number(p.price || 0),
    available: p.available !== false,
    recommended: Boolean(p.recommended),
    extras: normalizeExtras(p.extras),
    sortOrder: p.sortOrder ?? index,
  }))
}

function loadCachedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        theme: DEFAULT_THEME,
        store: DEFAULT_STORE,
        categories: DEFAULT_CATEGORIES,
        products: normalizeProducts(DEFAULT_PRODUCTS),
        adminPassword: DEFAULT_LOCAL_PASSWORD,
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
      adminPassword: parsed.adminPassword || DEFAULT_LOCAL_PASSWORD,
    }
  } catch {
    return {
      theme: DEFAULT_THEME,
      store: DEFAULT_STORE,
      categories: DEFAULT_CATEGORIES,
      products: normalizeProducts(DEFAULT_PRODUCTS),
      adminPassword: DEFAULT_LOCAL_PASSWORD,
    }
  }
}

function normalizePaymentMethods(list) {
  if (!Array.isArray(list)) return DEFAULT_STORE.paymentMethods
  const cleaned = list
    .map((m) => String(m || '').trim())
    .filter(Boolean)
  return cleaned.length > 0 ? cleaned : DEFAULT_STORE.paymentMethods
}

function mapSettingsRowToState(row) {
  return {
    theme: {
      primaryColor: row.primary_color || DEFAULT_THEME.primaryColor,
      bgColor: row.bg_color || DEFAULT_THEME.bgColor,
      cardBgColor: row.card_bg_color || DEFAULT_THEME.cardBgColor,
      textColor: row.text_color || DEFAULT_THEME.textColor,
      cardShape: row.card_shape || DEFAULT_THEME.cardShape,
      cardLayout: row.card_layout || DEFAULT_THEME.cardLayout,
    },
    store: {
      name: row.name ?? DEFAULT_STORE.name,
      tagline: row.tagline ?? DEFAULT_STORE.tagline,
      coverUrl: row.cover_url || DEFAULT_STORE.coverUrl,
      avatarUrl: row.avatar_url || DEFAULT_STORE.avatarUrl,
      whatsappNumber: row.whatsapp_number ?? DEFAULT_STORE.whatsappNumber,
      isOpen: row.is_open ?? DEFAULT_STORE.isOpen,
      schedule: row.schedule ?? DEFAULT_STORE.schedule,
      prepTime: row.prep_time ?? DEFAULT_STORE.prepTime,
      address: row.address ?? DEFAULT_STORE.address,
      mapUrl: row.map_url ?? DEFAULT_STORE.mapUrl,
      deliveryFee: Number(row.delivery_fee ?? DEFAULT_STORE.deliveryFee),
      instagram: row.instagram ?? DEFAULT_STORE.instagram,
      deliveryEnabled: row.delivery_enabled ?? DEFAULT_STORE.deliveryEnabled,
      pickupEnabled: row.pickup_enabled ?? DEFAULT_STORE.pickupEnabled,
      paymentMethods: normalizePaymentMethods(row.payment_methods),
    },
  }
}

function mapStateToSettingsRow(theme, store) {
  return {
    id: 1,
    name: store.name,
    tagline: store.tagline,
    cover_url: store.coverUrl,
    avatar_url: store.avatarUrl,
    whatsapp_number: store.whatsappNumber,
    is_open: Boolean(store.isOpen),
    schedule: store.schedule,
    prep_time: store.prepTime,
    address: store.address,
    map_url: store.mapUrl,
    delivery_fee: Number(store.deliveryFee || 0),
    instagram: store.instagram,
    delivery_enabled: store.deliveryEnabled !== false,
    pickup_enabled: store.pickupEnabled !== false,
    payment_methods: normalizePaymentMethods(store.paymentMethods),
    primary_color: theme.primaryColor,
    bg_color: theme.bgColor,
    card_bg_color: theme.cardBgColor,
    text_color: theme.textColor,
    card_shape: theme.cardShape,
    card_layout: theme.cardLayout,
  }
}

function mapDbProduct(row) {
  return {
    id: row.id,
    categoryId: row.category_id || 'all',
    name: row.name,
    description: row.description || '',
    price: Number(row.price || 0),
    image:
      row.image_url ||
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    recommended: Boolean(row.recommended),
    badge: row.badge || null,
    available: row.available !== false,
    extras: normalizeExtras(row.extras),
    sortOrder: row.sort_order ?? 0,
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
  const [state, setState] = useState(loadCachedState)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)
  const [syncError, setSyncError] = useState(null)

  const [authUser, setAuthUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)

  // Persist snapshot locally for instant mobile load
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore localStorage quota errors
    }
  }, [state])

  // Supabase Auth session listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false)
      return
    }

    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setAuthUser(data?.session?.user ?? null)
      setAuthLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null)
      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Fetch store_settings, categories, and products from Supabase
  const refreshFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return

    setIsLoading(true)
    setSyncError(null)

    try {
      const [settingsRes, categoriesRes, productsRes] = await Promise.all([
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('categories')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('products')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ])

      if (settingsRes.error) throw settingsRes.error
      if (categoriesRes.error) throw categoriesRes.error
      if (productsRes.error) throw productsRes.error

      setState((prev) => {
        const mappedSettings = settingsRes.data
          ? mapSettingsRowToState(settingsRes.data)
          : { theme: prev.theme, store: prev.store }

        const dbCategories = (categoriesRes.data || []).map((c) => ({
          id: c.id,
          name: c.name,
          sortOrder: c.sort_order ?? 0,
        }))

        const dbProducts = (productsRes.data || []).map(mapDbProduct)

        return {
          ...prev,
          theme: mappedSettings.theme,
          store: mappedSettings.store,
          categories: [{ id: 'all', name: 'Todas' }, ...dbCategories],
          products: dbProducts,
        }
      })
    } catch (err) {
      setSyncError(err.message || 'Error al sincronizar con Supabase')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshFromSupabase()
  }, [refreshFromSupabase])

  // --- Auth helpers ---
  const signInAdmin = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      if (password.trim() === state.adminPassword) {
        return { mode: 'local' }
      }
      throw new Error('Contraseña incorrecta.')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) {
      throw new Error(
        error.message === 'Invalid login credentials'
          ? 'Correo o contraseña incorrectos.'
          : error.message,
      )
    }
    return { mode: 'supabase', user: data.user }
  }

  const signOutAdmin = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
  }

  const updateAdminPassword = async (newPassword) => {
    const clean = String(newPassword || '').trim()
    if (!clean) return

    if (isSupabaseConfigured && supabase && authUser) {
      if (clean.length < 6) {
        throw new Error('La contraseña en Supabase debe tener al menos 6 caracteres.')
      }
      const { error } = await supabase.auth.updateUser({ password: clean })
      if (error) throw new Error(error.message)
      return
    }

    setState((prev) => ({ ...prev, adminPassword: clean }))
  }

  // --- Theme & Store settings ---
  const persistSettingsRow = async (nextTheme, nextStore) => {
    if (!isSupabaseConfigured || !supabase || !authUser) return
    const payload = mapStateToSettingsRow(nextTheme, nextStore)
    const { error } = await supabase
      .from('store_settings')
      .upsert(payload, { onConflict: 'id' })
    if (error) throw new Error(error.message)
  }

  const updateTheme = async (partial, { persist = true } = {}) => {
    const nextTheme = { ...state.theme, ...partial }
    setState((prev) => ({ ...prev, theme: nextTheme }))
    if (persist) {
      await persistSettingsRow(nextTheme, state.store)
    }
  }

  const resetTheme = async ({ persist = false } = {}) => {
    setState((prev) => ({ ...prev, theme: DEFAULT_THEME }))
    if (persist) {
      await persistSettingsRow(DEFAULT_THEME, state.store)
    }
  }

  const updateStore = async (partial) => {
    const nextStore = { ...state.store, ...partial }
    setState((prev) => ({ ...prev, store: nextStore }))
    await persistSettingsRow(state.theme, nextStore)
  }

  const saveBrandAndTheme = async (themeDraft, storePartial = {}) => {
    const nextTheme = { ...state.theme, ...themeDraft }
    const nextStore = { ...state.store, ...storePartial }
    setState((prev) => ({ ...prev, theme: nextTheme, store: nextStore }))
    await persistSettingsRow(nextTheme, nextStore)
  }

  // --- Products CRUD ---
  const addProduct = async (productData) => {
    const cleanImage =
      productData.image?.trim() ||
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80'

    if (isSupabaseConfigured && supabase) {
      const categoryUuid =
        productData.categoryId && productData.categoryId !== 'all'
          ? productData.categoryId
          : null

      const { data, error } = await supabase
        .from('products')
        .insert({
          name: productData.name.trim(),
          category_id: categoryUuid,
          price: Number(productData.price) || 0,
          description: (productData.description || '').trim(),
          image_url: cleanImage,
          recommended: Boolean(productData.recommended),
          badge: productData.badge || null,
          available: productData.available !== false,
          extras: normalizeExtras(productData.extras),
          sort_order: 0,
        })
        .select('*')
        .single()

      if (error) throw new Error(error.message)

      const created = mapDbProduct(data)
      setState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
      }))
      return created
    }

    const id = `${slugify(productData.name)}-${Date.now().toString(36)}`
    const newProduct = {
      id,
      name: productData.name.trim(),
      categoryId: productData.categoryId,
      price: Number(productData.price) || 0,
      description: (productData.description || '').trim(),
      image: cleanImage,
      recommended: Boolean(productData.recommended),
      badge: productData.badge || null,
      available: productData.available !== false,
      extras: Array.isArray(productData.extras) ? productData.extras : [],
    }
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }))
    return newProduct
  }

  const updateProduct = async (id, partial) => {
    if (isSupabaseConfigured && supabase) {
      const dbUpdate = {}
      if (partial.name !== undefined) dbUpdate.name = partial.name.trim()
      if (partial.categoryId !== undefined) {
        dbUpdate.category_id =
          partial.categoryId && partial.categoryId !== 'all'
            ? partial.categoryId
            : null
      }
      if (partial.price !== undefined) dbUpdate.price = Number(partial.price) || 0
      if (partial.description !== undefined) {
        dbUpdate.description = partial.description.trim()
      }
      if (partial.image !== undefined) dbUpdate.image_url = partial.image.trim()
      if (partial.recommended !== undefined) {
        dbUpdate.recommended = Boolean(partial.recommended)
      }
      if (partial.badge !== undefined) dbUpdate.badge = partial.badge
      if (partial.available !== undefined) {
        dbUpdate.available = Boolean(partial.available)
      }
      if (partial.extras !== undefined) {
        dbUpdate.extras = normalizeExtras(partial.extras)
      }

      const { data, error } = await supabase
        .from('products')
        .update(dbUpdate)
        .eq('id', id)
        .select('*')
        .single()

      if (error) throw new Error(error.message)
      const updated = mapDbProduct(data)
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? updated : p)),
      }))
      return
    }

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, ...partial } : p,
      ),
    }))
  }

  const deleteProduct = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw new Error(error.message)
    }
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }))
  }

  const toggleProductAvailability = async (id) => {
    const target = state.products.find((p) => p.id === id)
    if (!target) return
    const nextAvailable = target.available === false

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, available: nextAvailable } : p,
      ),
    }))

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('products')
        .update({ available: nextAvailable })
        .eq('id', id)

      if (error) {
        // Revert optimistic update on failure
        setState((prev) => ({
          ...prev,
          products: prev.products.map((p) =>
            p.id === id ? { ...p, available: !nextAvailable } : p,
          ),
        }))
        throw new Error(error.message)
      }
    }
  }

  // --- Categories CRUD ---
  const addCategory = async (name) => {
    const trimmed = name.trim()
    if (!trimmed) return

    const editable = state.categories.filter((c) => c.id !== 'all')
    const nextSortOrder = editable.length + 1

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('categories')
        .insert({ name: trimmed, sort_order: nextSortOrder })
        .select('*')
        .single()

      if (error) throw new Error(error.message)

      setState((prev) => ({
        ...prev,
        categories: [
          ...prev.categories,
          { id: data.id, name: data.name, sortOrder: data.sort_order },
        ],
      }))
      return
    }

    const id = `${slugify(trimmed)}-${Date.now().toString(36)}`
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { id, name: trimmed, sortOrder: nextSortOrder },
      ],
    }))
  }

  const updateCategory = async (id, name) => {
    const trimmed = name.trim()
    if (!trimmed || id === 'all') return

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('categories')
        .update({ name: trimmed })
        .eq('id', id)
      if (error) throw new Error(error.message)
    }

    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === id ? { ...c, name: trimmed } : c,
      ),
    }))
  }

  const deleteCategory = async (id) => {
    if (id === 'all') return

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw new Error(error.message)
    }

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

  const moveCategory = async (id, direction) => {
    if (id === 'all') return
    const allTab = state.categories.find((c) => c.id === 'all')
    const editable = state.categories.filter((c) => c.id !== 'all')
    const idx = editable.findIndex((c) => c.id === id)
    if (idx === -1) return
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= editable.length) return

    const reordered = [...editable]
    const [moved] = reordered.splice(idx, 1)
    reordered.splice(targetIdx, 0, moved)

    const withSortOrder = reordered.map((cat, i) => ({
      ...cat,
      sortOrder: i + 1,
    }))

    setState((prev) => ({
      ...prev,
      categories: allTab ? [allTab, ...withSortOrder] : withSortOrder,
    }))

    if (isSupabaseConfigured && supabase) {
      const results = await Promise.all(
        withSortOrder.map((cat) =>
          supabase
            .from('categories')
            .update({ sort_order: cat.sortOrder })
            .eq('id', cat.id),
        ),
      )
      const failed = results.find((r) => r.error)
      if (failed?.error) throw new Error(failed.error.message)
    }
  }

  // --- Backup / Restore ---
  const exportBackup = useCallback(
    () => ({
      version: 2,
      exportedAt: new Date().toISOString(),
      theme: state.theme,
      store: state.store,
      categories: state.categories,
      products: state.products,
    }),
    [state.theme, state.store, state.categories, state.products],
  )

  const importBackup = async (data) => {
    if (!data || typeof data !== 'object') {
      throw new Error('El archivo JSON no tiene un formato válido.')
    }
    if (
      !data.store ||
      !Array.isArray(data.products) ||
      !Array.isArray(data.categories)
    ) {
      throw new Error(
        'El respaldo debe contener los datos del local, categorías y productos.',
      )
    }

    const nextTheme = { ...DEFAULT_THEME, ...(data.theme || {}) }
    const nextStore = { ...DEFAULT_STORE, ...(data.store || {}) }
    const rawCategories = data.categories.filter((c) => c.id !== 'all')

    if (isSupabaseConfigured && supabase && authUser) {
      // 1. Upsert store_settings
      await persistSettingsRow(nextTheme, nextStore)

      // 2. Replace categories & remap old category IDs -> new Supabase UUIDs
      const { error: delProdErr } = await supabase
        .from('products')
        .delete()
        .not('id', 'is', null)
      if (delProdErr) throw new Error(delProdErr.message)

      const { error: delCatErr } = await supabase
        .from('categories')
        .delete()
        .not('id', 'is', null)
      if (delCatErr) throw new Error(delCatErr.message)

      const oldToNewCatId = {}
      for (let i = 0; i < rawCategories.length; i += 1) {
        const cat = rawCategories[i]
        const { data: insertedCat, error: catErr } = await supabase
          .from('categories')
          .insert({ name: cat.name, sort_order: i + 1 })
          .select('*')
          .single()
        if (catErr) throw new Error(catErr.message)
        oldToNewCatId[cat.id] = insertedCat.id
      }

      // 3. Insert products mapped to the new category UUIDs
      if (data.products.length > 0) {
        const productRows = data.products.map((p, idx) => ({
          category_id: oldToNewCatId[p.categoryId] || null,
          name: p.name,
          description: p.description || '',
          price: Number(p.price || 0),
          image_url: p.image || p.image_url || '',
          recommended: Boolean(p.recommended),
          badge: p.badge || null,
          available: p.available !== false,
          extras: Array.isArray(p.extras) ? p.extras : [],
          sort_order: idx + 1,
        }))
        const { error: insProdErr } = await supabase
          .from('products')
          .insert(productRows)
        if (insProdErr) throw new Error(insProdErr.message)
      }

      await refreshFromSupabase()
      return
    }

    const categories = [{ id: 'all', name: 'Todas' }, ...rawCategories]
    setState((prev) => ({
      ...prev,
      theme: nextTheme,
      store: nextStore,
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
      isSupabaseConfigured,
      isLoading,
      syncError,
      authUser,
      authLoading,
      shapeClasses,
      containerMaxWidth,
      refreshFromSupabase,
      signInAdmin,
      signOutAdmin,
      updateTheme,
      resetTheme,
      updateStore,
      saveBrandAndTheme,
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
    [
      state,
      isLoading,
      syncError,
      authUser,
      authLoading,
      shapeClasses,
      containerMaxWidth,
      refreshFromSupabase,
      exportBackup,
    ],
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
