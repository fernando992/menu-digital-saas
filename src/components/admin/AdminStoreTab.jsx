import { useRef, useState } from 'react'
import {
  Bike,
  Check,
  CreditCard,
  Download,
  KeyRound,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export function AdminStoreTab({ onNotify }) {
  const {
    store,
    updateStore,
    adminPassword,
    isSupabaseConfigured,
    updateAdminPassword,
    exportBackup,
    importBackup,
  } = useTheme()

  const [form, setForm] = useState({
    name: store.name || '',
    tagline: store.tagline || '',
    whatsappNumber: store.whatsappNumber || '',
    isOpen: Boolean(store.isOpen),
    schedule: store.schedule || '',
    prepTime: store.prepTime || '',
    address: store.address || '',
    mapUrl: store.mapUrl || '',
    deliveryFee: String(store.deliveryFee ?? 0),
    instagram: store.instagram || '',
    deliveryEnabled: store.deliveryEnabled !== false,
    pickupEnabled: store.pickupEnabled !== false,
    paymentMethods:
      Array.isArray(store.paymentMethods) && store.paymentMethods.length > 0
        ? store.paymentMethods
        : ['Pago Móvil', 'Zelle', 'Efectivo', 'Binance'],
  })

  const [newMethod, setNewMethod] = useState('')
  const [editingMethodIdx, setEditingMethodIdx] = useState(null)
  const [editingMethodValue, setEditingMethodValue] = useState('')

  const [newPassword, setNewPassword] = useState(
    isSupabaseConfigured ? '' : adminPassword,
  )
  const [saving, setSaving] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [restoreError, setRestoreError] = useState('')
  const fileInputRef = useRef(null)

  const handleToggleDelivery = () => {
    setForm((prev) => {
      if (prev.deliveryEnabled && !prev.pickupEnabled) {
        onNotify('Debes mantener al menos una modalidad de entrega activa', 'error')
        return prev
      }
      return { ...prev, deliveryEnabled: !prev.deliveryEnabled }
    })
  }

  const handleTogglePickup = () => {
    setForm((prev) => {
      if (prev.pickupEnabled && !prev.deliveryEnabled) {
        onNotify('Debes mantener al menos una modalidad de entrega activa', 'error')
        return prev
      }
      return { ...prev, pickupEnabled: !prev.pickupEnabled }
    })
  }

  const handleAddPaymentMethod = () => {
    const trimmed = newMethod.trim()
    if (!trimmed) return
    const exists = form.paymentMethods.some(
      (m) => m.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      onNotify('Ese método de pago ya está en la lista', 'error')
      return
    }
    setForm((prev) => ({
      ...prev,
      paymentMethods: [...prev.paymentMethods, trimmed],
    }))
    setNewMethod('')
  }

  const handleSaveEditMethod = (idx) => {
    const trimmed = editingMethodValue.trim()
    if (!trimmed) return
    setForm((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.map((m, i) =>
        i === idx ? trimmed : m,
      ),
    }))
    setEditingMethodIdx(null)
    setEditingMethodValue('')
  }

  const handleRemovePaymentMethod = (idx) => {
    if (form.paymentMethods.length <= 1) {
      onNotify('Debe quedar al menos un método de pago activo', 'error')
      return
    }
    setForm((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter((_, i) => i !== idx),
    }))
    if (editingMethodIdx === idx) {
      setEditingMethodIdx(null)
      setEditingMethodValue('')
    }
  }

  const handleSaveStore = async (e) => {
    e.preventDefault()
    if (form.paymentMethods.length === 0) {
      onNotify('Agrega al menos un método de pago antes de guardar', 'error')
      return
    }

    setSaving(true)
    try {
      await updateStore({
        ...form,
        name: form.name.trim() || 'Mi Restaurante',
        whatsappNumber: form.whatsappNumber.replace(/\D/g, ''),
        deliveryFee: Math.max(0, Number(form.deliveryFee) || 0),
        deliveryEnabled: Boolean(form.deliveryEnabled),
        pickupEnabled: Boolean(form.pickupEnabled),
        paymentMethods: form.paymentMethods,
      })

      if (newPassword.trim()) {
        if (isSupabaseConfigured || newPassword.trim() !== adminPassword) {
          await updateAdminPassword(newPassword.trim())
          if (isSupabaseConfigured) setNewPassword('')
        }
      }
      onNotify('Datos del local guardados correctamente')
    } catch (err) {
      onNotify(err.message || 'Error al guardar datos del local', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDownloadBackup = () => {
    const backup = exportBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const date = new Date().toISOString().slice(0, 10)
    const slug = (store.name || 'menu')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
    const link = document.createElement('a')
    link.href = url
    link.download = `respaldo-${slug}-${date}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    onNotify('Copia de seguridad descargada (.json)')
  }

  const handleRestoreFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setRestoreError('')
    setRestoring(true)

    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''))
        await importBackup(parsed)
        setForm({
          name: parsed.store?.name || '',
          tagline: parsed.store?.tagline || '',
          whatsappNumber: parsed.store?.whatsappNumber || '',
          isOpen: Boolean(parsed.store?.isOpen),
          schedule: parsed.store?.schedule || '',
          prepTime: parsed.store?.prepTime || '',
          address: parsed.store?.address || '',
          mapUrl: parsed.store?.mapUrl || '',
          deliveryFee: String(parsed.store?.deliveryFee ?? 0),
          instagram: parsed.store?.instagram || '',
          deliveryEnabled: parsed.store?.deliveryEnabled !== false,
          pickupEnabled: parsed.store?.pickupEnabled !== false,
          paymentMethods:
            Array.isArray(parsed.store?.paymentMethods) &&
            parsed.store.paymentMethods.length > 0
              ? parsed.store.paymentMethods
              : ['Pago Móvil', 'Zelle', 'Efectivo', 'Binance'],
        })
        onNotify('Respaldo restaurado y sincronizado con éxito')
      } catch (err) {
        setRestoreError(
          err.message || 'No se pudo restaurar el archivo JSON de respaldo.',
        )
      } finally {
        setRestoring(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveStore} className="space-y-5">
        {/* Manual Open / Closed Toggle */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-stone-900">
              Estado actual del local
            </p>
            <p className="text-xs text-stone-500 mt-0.5">
              {form.isOpen
                ? 'Clientes pueden enviar pedidos por WhatsApp normalmente'
                : 'El menú sigue visible, pero el envío de pedidos queda bloqueado'}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({ ...prev, isOpen: !prev.isOpen }))
            }
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
              form.isOpen
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            {form.isOpen ? '🟢 Abierto' : '🔴 Cerrado'}
          </button>
        </section>

        {/* Delivery & Pickup Configurable Modes */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Modalidades de Entrega
          </h2>

          <div className="divide-y divide-stone-100">
            {/* Delivery Switch */}
            <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-9 w-9 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0">
                  <Bike className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    Delivery (Envío a domicilio)
                  </p>
                  <p className="text-xs text-stone-500">
                    Solicita dirección de entrega y suma la tarifa de envío
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.deliveryEnabled}
                onClick={handleToggleDelivery}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  form.deliveryEnabled ? 'bg-emerald-500' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    form.deliveryEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Pickup Switch */}
            <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-9 w-9 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                  <Store className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    Retiro en tienda (Pickup)
                  </p>
                  <p className="text-xs text-stone-500">
                    El cliente pasa a recoger su pedido directo por el local
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.pickupEnabled}
                onClick={handleTogglePickup}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  form.pickupEnabled ? 'bg-emerald-500' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    form.pickupEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Configurable Payment Methods */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-stone-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Métodos de Pago Aceptados
            </h2>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddPaymentMethod()
                }
              }}
              placeholder="Ej. Pago Móvil, Zelle, Efectivo, Cashea..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
            />
            <button
              type="button"
              onClick={handleAddPaymentMethod}
              className="px-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Añadir</span>
            </button>
          </div>

          <ul className="divide-y divide-stone-100">
            {form.paymentMethods.map((method, idx) => {
              const isEditing = editingMethodIdx === idx
              return (
                <li
                  key={`${method}-${idx}`}
                  className="py-2 flex items-center justify-between gap-2 text-sm"
                >
                  {isEditing ? (
                    <div className="flex-1 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingMethodValue}
                        onChange={(e) => setEditingMethodValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleSaveEditMethod(idx)
                          }
                          if (e.key === 'Escape') {
                            setEditingMethodIdx(null)
                          }
                        }}
                        autoFocus
                        className="flex-1 px-3 py-1.5 rounded-lg border border-orange-500 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEditMethod(idx)}
                        className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                        aria-label="Guardar método"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMethodIdx(null)}
                        className="p-1.5 rounded-lg bg-stone-100 text-stone-600 cursor-pointer"
                        aria-label="Cancelar"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium text-stone-800 truncate">
                        {method}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMethodIdx(idx)
                            setEditingMethodValue(method)
                          }}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                          aria-label={`Editar ${method}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePaymentMethod(idx)}
                          disabled={form.paymentMethods.length <= 1}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                          aria-label={`Eliminar ${method}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        {/* Store Details */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Información del Local
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Nombre del local
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Descripción corta
              </label>
              <textarea
                rows={2}
                value={form.tagline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tagline: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none resize-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                WhatsApp receptor de pedidos
              </label>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsappNumber: e.target.value,
                  }))
                }
                placeholder="584121234567"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
              <span className="text-[11px] text-stone-400">
                Código de país + número sin espacios ni +
              </span>
            </div>

            <div className={form.deliveryEnabled ? '' : 'opacity-50'}>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Costo de Delivery ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                disabled={!form.deliveryEnabled}
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deliveryFee: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Horarios de atención
              </label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, schedule: e.target.value }))
                }
                placeholder="Mar – Dom · 12:00 pm a 10:30 pm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Tiempo estimado
              </label>
              <input
                type="text"
                value={form.prepTime}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, prepTime: e.target.value }))
                }
                placeholder="20 – 30 min"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Dirección del local
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Enlace de Google Maps
              </label>
              <input
                type="url"
                value={form.mapUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, mapUrl: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Instagram
              </label>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, instagram: e.target.value }))
                }
                placeholder="@tulocal"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
              />
            </div>
          </div>
        </section>

        {/* Configurable Admin Password */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-stone-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              {isSupabaseConfigured
                ? 'Cambiar Contraseña (Supabase Auth)'
                : 'Clave del Panel Administrativo'}
            </h2>
          </div>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={
              isSupabaseConfigured
                ? 'Deja en blanco para mantener la actual (mín. 6 caracteres)'
                : 'Contraseña de acceso a /admin'
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-sm outline-none focus:ring-2 focus:ring-orange-600 focus:bg-white"
          />
        </section>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#DC4F08] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Guardando...' : 'Guardar datos del local'}</span>
        </button>
      </form>

      {/* BACKUP & RESTORE */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Copia de Seguridad (Respaldo)
          </h2>
        </div>
        <p className="text-xs text-stone-500 leading-relaxed">
          Descarga un archivo con todos tus productos, categorías, diseño y
          datos del local, o restaura una copia directamente en tu base de
          datos.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="py-3 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Descargar Copia de Seguridad (.json)</span>
          </button>

          <label className="py-3 px-4 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>
              {restoring ? 'Restaurando...' : 'Restaurar Copia (.json)'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              disabled={restoring}
              accept="application/json,.json"
              onChange={handleRestoreFile}
              className="sr-only"
            />
          </label>
        </div>

        {restoreError && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {restoreError}
          </p>
        )}
      </section>
    </div>
  )
}
