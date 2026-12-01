import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Database, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export function AdminLogin({ onLocalSuccess }) {
  const { store, adminPassword, isSupabaseConfigured, signInAdmin } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSupabaseConfigured && !email.trim()) {
      setError('Ingresa tu correo electrónico de administrador.')
      return
    }
    if (!password) {
      setError('Ingresa tu contraseña.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await signInAdmin({ email, password })
      if (res.mode === 'local' && onLocalSuccess) {
        onLocalSuccess()
      }
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1C1917] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al menú público</span>
        </Link>

        <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 sm:p-7">
          <div className="flex flex-col items-center text-center">
            <img
              src={store.avatarUrl}
              alt={store.name}
              className="h-16 w-16 rounded-full object-cover border-2 border-stone-100 shadow-xs"
            />
            <h1 className="font-editorial text-2xl font-bold mt-3">
              {store.name}
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Panel de administración del menú
            </p>
            <span
              className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                isSupabaseConfigured
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              <Database className="h-3 w-3" />
              {isSupabaseConfigured
                ? 'Conectado a Supabase Auth'
                : 'Modo local (configura .env para Supabase)'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSupabaseConfigured && (
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Correo electrónico
                </label>
                <div className="relative flex items-center">
                  <Mail className="h-4 w-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="dueno@turestaurante.com"
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-[#FAF8F5] text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                Contraseña de acceso
              </label>
              <div className="relative flex items-center">
                <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Ingresa tu contraseña"
                  autoFocus={!isSupabaseConfigured}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-stone-200 bg-[#FAF8F5] text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 text-stone-400 hover:text-stone-700 cursor-pointer p-1"
                  aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] disabled:opacity-60 text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
            >
              {submitting ? 'Verificando acceso...' : 'Entrar al panel'}
            </button>

            {isSupabaseConfigured ? (
              <p className="text-center text-xs text-stone-500 pt-1 leading-relaxed">
                Inicia sesión con el usuario creado en{' '}
                <span className="font-semibold text-stone-700">
                  Supabase → Authentication → Users
                </span>
                .
              </p>
            ) : (
              adminPassword === '1234' && (
                <p className="text-center text-xs text-stone-500 pt-1">
                  Clave local de prueba:{' '}
                  <span className="font-mono font-bold text-stone-700 bg-stone-100 px-1.5 py-0.5 rounded">
                    1234
                  </span>
                </p>
              )
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
