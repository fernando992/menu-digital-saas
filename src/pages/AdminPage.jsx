import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  FolderKanban,
  LogOut,
  Palette,
  Store,
  UtensilsCrossed,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { AdminLogin } from '../components/admin/AdminLogin'
import { AdminProductsTab } from '../components/admin/AdminProductsTab'
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab'
import { AdminVisualTab } from '../components/admin/AdminVisualTab'
import { AdminStoreTab } from '../components/admin/AdminStoreTab'

const LOCAL_AUTH_SESSION_KEY = 'menu_digital_admin_auth_v1'

const TABS = [
  { id: 'products', label: 'Productos', icon: UtensilsCrossed },
  { id: 'categories', label: 'Categorías', icon: FolderKanban },
  { id: 'visual', label: 'Visual y Marca', icon: Palette },
  { id: 'store', label: 'Local y Respaldo', icon: Store },
]

export function AdminPage() {
  const {
    store,
    isSupabaseConfigured,
    authUser,
    authLoading,
    syncError,
    signOutAdmin,
  } = useTheme()

  const [localAuth, setLocalAuth] = useState(
    () => sessionStorage.getItem(LOCAL_AUTH_SESSION_KEY) === 'true',
  )
  const [activeTab, setActiveTab] = useState('products')
  const [toast, setToast] = useState(null)

  const notify = (message, type = 'success') => {
    setToast({ message, type })
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const handleLocalLoginSuccess = () => {
    sessionStorage.setItem(LOCAL_AUTH_SESSION_KEY, 'true')
    setLocalAuth(true)
  }

  const handleLogout = async () => {
    sessionStorage.removeItem(LOCAL_AUTH_SESSION_KEY)
    setLocalAuth(false)
    await signOutAdmin()
  }

  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5] text-[#1C1917] flex items-center justify-center p-4">
        <p className="text-sm font-medium text-stone-500">
          Verificando sesión...
        </p>
      </div>
    )
  }

  const isAuthenticated = isSupabaseConfigured ? Boolean(authUser) : localAuth

  if (!isAuthenticated) {
    return <AdminLogin onLocalSuccess={handleLocalLoginSuccess} />
  }

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1C1917] pb-12">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={store.avatarUrl}
              alt={store.name}
              className="h-9 w-9 rounded-full object-cover border border-stone-200 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-editorial text-base font-bold leading-tight truncate">
                {store.name}
              </h1>
              <p className="text-[11px] text-stone-500 flex items-center gap-1 truncate">
                <Database className="h-3 w-3 shrink-0 text-emerald-600" />
                <span>
                  {isSupabaseConfigured
                    ? authUser?.email || 'Supabase conectado'
                    : 'Modo local'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Ver tienda pública</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 4 Main Tabs */}
        <nav
          className="max-w-2xl mx-auto px-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5"
          aria-label="Secciones del panel"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 pt-5 space-y-4">
        {syncError && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-bold">Aviso de sincronización con Supabase</p>
              <p className="mt-0.5 opacity-85">{syncError}</p>
              <p className="mt-1 opacity-75">
                Asegúrate de haber ejecutado el archivo{' '}
                <code className="font-mono">supabase_schema.sql</code> en el SQL
                Editor de Supabase.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'products' && <AdminProductsTab onNotify={notify} />}
        {activeTab === 'categories' && <AdminCategoriesTab onNotify={notify} />}
        {activeTab === 'visual' && <AdminVisualTab onNotify={notify} />}
        {activeTab === 'store' && <AdminStoreTab onNotify={notify} />}
      </main>

      {/* Clean Floating Toast */}
      {toast && (
        <div className="fixed bottom-5 inset-x-0 z-50 px-4 pointer-events-none flex justify-center">
          <div
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-xs sm:text-sm font-semibold shadow-lg animate-sheet-up ${
              toast.type === 'error' ? 'bg-red-700' : 'bg-stone-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-200 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  )
}
